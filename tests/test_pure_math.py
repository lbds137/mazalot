"""The engine's pure arithmetic: time conversions, the vedic divisions, the dasha
tables. No ephemeris files and no monkeypatching needed — these run anywhere the
package imports."""
import math
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import pytest
import swisseph as swe

import engine as E


# ---------------------------------------------------------------- time and angles

def test_julday_j2000():
    """The J2000 epoch is the one fixed point every ephemeris agrees on."""
    assert E.julday((2000, 1, 1, 12.0)) == pytest.approx(2451545.0, abs=1e-9)


def test_jd_of_matches_julday():
    dt = datetime(2000, 1, 1, 12, tzinfo=timezone.utc)
    assert E.jd_of(dt) == pytest.approx(E.julday((2000, 1, 1, 12.0)), abs=1e-9)


def test_jd_of_converts_to_utc():
    athens = ZoneInfo("Europe/Athens")  # UTC+2 in January
    dt = datetime(2000, 1, 1, 14, tzinfo=athens)  # 12:00 UT
    assert E.jd_of(dt) == pytest.approx(2451545.0, abs=1e-9)


def test_dt_of_roundtrip():
    athens = ZoneInfo("Europe/Athens")
    assert E.dt_of(2451545.0, timezone.utc) == datetime(2000, 1, 1, 12, tzinfo=timezone.utc)
    local = E.dt_of(2451545.0, athens)
    # The conversion itself, not just the instant: aware-datetime equality would pass
    # even without astimezone.
    assert local.hour == 14 and local.minute == 0 and local.utcoffset() == timedelta(hours=2)


def test_date_of():
    assert E.date_of(2451545.0) == "2000-01-01"


def test_now_jd_is_plausible():
    assert 2451545.0 < E.now_jd() < 2520000  # after J2000, before ~2150


def test_diff_signed_wraps():
    assert E.diff(30, 350) == pytest.approx(40)
    assert E.diff(350, 30) == pytest.approx(-40)
    assert E.diff(10, 10) == pytest.approx(0)
    assert E.diff(0, 179) == pytest.approx(-179)
    assert E.diff(0, 181) == pytest.approx(179)


def test_diff_at_opposition():
    # The two 180-apart arguments both return -180 (Python's % is non-negative), so the
    # docstring's "(-180, 180]" never sees +180. Opposition tests use abs(), as the
    # callers do; pinned here so a change is a conscious one.
    assert abs(E.diff(0, 180)) == pytest.approx(180)
    assert abs(E.diff(180, 0)) == pytest.approx(180)


def test_diff_roundtrip_property():
    for a in range(0, 360, 15):
        for b in range(0, 360, 15):
            d = E.diff(a, b)
            assert -180 <= d <= 180
            assert b == (a - d) % 360


def test_norm360_wraps_exact_360():
    # x % 360 of a tiny negative dividend (e.g. -1e-16) rounds to exactly 360.0, which
    # the producers read back as 0.0; every other longitude passes through untouched.
    assert E.norm360(360.0) == 0.0
    assert E.norm360(0.0) == 0.0
    assert E.norm360(359.999) == 359.999
    assert E.norm360((-1e-16) % 360) == 0.0


def test_bisect_finds_sign_changes():
    assert E.bisect(lambda x: x - 0.7, 0, 1) == pytest.approx(0.7, rel=1e-9)
    assert E.bisect(lambda x: 0.3 - x, 0, 1) == pytest.approx(0.3, rel=1e-9)


# ---------------------------------------------------------------- vedic divisions

def test_navamsa_sign_starts():
    # Movable signs start from themselves, fixed from the 9th, dual from the 5th.
    assert E.navamsa_sign(0.0) == 0          # Aries 0° -> Aries
    assert E.navamsa_sign(30.0) == 9         # Taurus 0° -> Capricorn
    assert E.navamsa_sign(60.0) == 6         # Gemini 0° -> Libra
    assert E.navamsa_sign(90.0) == 3         # Cancer 0° -> Cancer
    assert E.navamsa_sign(120.0) == 0        # Leo 0° -> Aries
    assert E.navamsa_sign(150.0) == 9        # Virgo 0° -> Sagittarius
    assert E.navamsa_sign(330.0) == 3        # Pisces 0° -> Cancer


def test_navamsa_sign_pada_boundary():
    assert E.navamsa_sign(3.4) == 1          # 3°20'–6°40' of Aries -> Taurus
    assert E.navamsa_sign(3.0) == 0


def test_navamsa_sign_wraps():
    for sid in (0.0, 7.3, 44.4, 179.9, 359.99):
        assert E.navamsa_sign(sid) == E.navamsa_sign(sid + 360)


def test_nakshatra_of_known():
    assert E.nakshatra_of(0.0) == ("Ashwini", 1, "Ketu", "Ashvins")
    assert E.nakshatra_of(100.5) == ("Pushya", 3, "Saturn", "Brihaspati")
    assert E.nakshatra_of(359.9) == ("Revati", 4, "Mercury", "Pushan")


def test_nakshatra_of_off_boundary():
    # Exact division points sit on float noise (120/(360/27) is a hair under 9), so the
    # Ashlesha/Magha boundary at 120° is asserted from either side, not on the knife edge.
    assert E.nakshatra_of(119.9) == ("Ashlesha", 4, "Mercury", "Nagas")
    assert E.nakshatra_of(120.1)[0] == "Magha"
    assert E.nakshatra_of(120.1)[2] == "Ketu"  # Magha's dasha lord: 10th nakshatra (index 9) -> lord cycle index 0


def test_edge_of():
    assert E.edge_of(0.0, 1.5) == 0
    assert E.edge_of(0.75, 1.5) == pytest.approx(45)   # dead centre: 45' either way
    assert E.edge_of(0.4, 0.5) == pytest.approx(6)     # nearer edge is ahead: 0.1° = 6'
    assert E.edge_of(29.9, 1.5) == pytest.approx(6)    # wraps to the next sign's edge


def test_d20_of():
    assert E.d20_of(0.0) == (0, "Kali", 0)
    assert E.d20_of(31.0) == (8, "Daya", E.edge_of(1.0, 1.5))  # Taurus starts from Sagittarius
    sign, goddess, edge = E.d20_of(46.0)  # 16° Taurus: 11th part -> Libra (Sagittarius start + 10)
    assert (sign, goddess) == (6, "Pingala")
    assert edge == pytest.approx(30)


def test_d60_of():
    assert E.d60_of(0.0) == (0, "Ghora", ("Ghoransh", "malefic"), 0)
    assert E.d60_of(1.0) == (2, "Deva", ("Deva", "benefic"), 0)
    # Odd signs run reversed: 0° Taurus is the 60th part, Indurekha.
    assert E.d60_of(30.0) == (1, "Indurekha", ("Indurekha", "benefic"), 0)


def test_chara_karakas_rank_by_degree():
    sid = {"Sun": 5.5, "Moon": 59.9, "Mars": 60.2, "Mercury": 105.0,
           "Venus": 127.0, "Jupiter": 178.0, "Saturn": 183.0}
    assert E.chara_karakas(sid) == ["Moon", "Jupiter", "Mercury", "Venus", "Sun", "Saturn", "Mars"]


def test_karakamsa_cotenants_excludes_true_points():
    # N.Node (true) and Lilith (true) share the Sun's D9 sign, but the filter's set of
    # true points drops them — these rows pin the filter against both real natal names.
    # The Sun sits at 100.5, clear of the 100.0 pada boundary (at 100.0 the in-sign
    # offset of 10.0 floors to pada 2 under float 30/9), so Sun, Moon and the
    # true node all fall in Cancer's fourth navamsa, D9 Libra (sign 6).
    sid = {"Ascendant": 10.0, "Sun": 100.5, "Moon": 103.0, "N.Node (true)": 101.0,
           "Lilith (true)": 101.0, "Mars": 250.0}
    assert E.karakamsa_cotenants(sid, "Sun") == ["Moon"]


EQUAL_CUSPS = tuple(i * 30.0 for i in range(12))


def test_placidus_house():
    assert E.placidus_house(0.0, EQUAL_CUSPS) == 1
    assert E.placidus_house(5.0, EQUAL_CUSPS) == 1
    assert E.placidus_house(30.0, EQUAL_CUSPS) == 2
    assert E.placidus_house(359.0, EQUAL_CUSPS) == 12


def test_shown_renames_nodes_drops_true_node():
    sid = {"Ascendant": 10.0, "N.Node (true)": 5.0, "N.Node (mean)": 100.0, "S.Node (mean)": 280.0}
    assert E.shown(sid) == [("Ascendant", 10.0), ("Rahu (mean)", 100.0), ("Ketu (mean)", 280.0)]


def test_serpent_points():
    sid = {"Sun": 0.0,          # Ashwini: Ketu's
           "Moon": 100.0,       # Pushya: Saturn's, Brihaspati deity -> not serpent
           "Mercury": 110.0,    # Ashlesha: the Nagas
           "Mars": 334.0,       # U.Bhadrapada: Ahirbudhnya
           "Venus": 308.0,      # Shatabhisha: Rahu's
           "Jupiter": 130.0,    # Magha: Ketu's
           "Midheaven": 0.0, "N.Node (mean)": 5.0, "S.Node (mean)": 8.0}
    got = E.serpent_points(sid)
    assert [n for n, _ in got] == ["Sun", "Mercury", "Mars", "Venus", "Jupiter"]


def test_gandanta_points():
    sid = {"Sun": 119.5,         # 29°30' Cancer: last 3°20' of a water sign
           "Moon": 120.0,        # 0° Leo: first 3°20' of a fire sign
           "Mercury": 119.0,     # 29° Cancer
           "Venus": 110.0,       # 20° Cancer: outside the band
           "Mars": 3.0,          # 3° Aries
           "Jupiter": 4.0,       # 4° Aries: outside
           "Midheaven": 120.0, "N.Node (mean)": 120.0, "S.Node (mean)": 3.0}
    assert [n for n, _ in E.gandanta_points(sid)] == ["Sun", "Moon", "Mercury", "Mars"]


def test_near_bendings():
    pts = [("Sun", 88.0), ("Moon", 93.0), ("Mercury", 267.0), ("Venus", 45.0),
           ("N.Node (true)", 90.0)]
    assert E.near_bendings(pts, 0.0) == [("Sun", pytest.approx(2.0)),
                                         ("Moon", pytest.approx(3.0)),
                                         ("Mercury", pytest.approx(3.0))]


def test_near_bendings_node_offset():
    # The axis, not the node longitude: squares sit at node+90 and node+270.
    pts = [("Sun", 10.0), ("Moon", 7.0)]
    assert E.near_bendings(pts, 100.0) == [("Sun", pytest.approx(0.0, abs=1e-9)),
                                           ("Moon", pytest.approx(3.0))]


# ---------------------------------------------------------------- vimshottari

NAK = 360 / 27


def test_vimshottari_from_nakshatra_start():
    vt = E.vimshottari(0.0, 1000.0, 1000.0)
    assert [m.lord for m in vt.mahas] == ["Ketu", "Venus", "Sun", "Moon", "Mars",
                                          "Rahu", "Jupiter", "Saturn", "Mercury"]
    for m in vt.mahas:
        assert (m.end - m.start) == pytest.approx(E.DASHA_YEARS[m.lord] * 365.25)
    assert vt.mahas[0].start == 1000.0
    for a, b in zip(vt.mahas, vt.mahas[1:]):
        assert a.end == b.start
    assert vt.mahas[-1].end - vt.mahas[0].start == pytest.approx(120 * 365.25, rel=1e-12)


def test_vimshottari_mid_nakshatra_start():
    # Half-way into Ashwini: 3.5 of Ketu's 7 years already elapsed at birth.
    vt = E.vimshottari(NAK / 2, 1000.0, 1000.0)
    assert vt.mahas[0].start == pytest.approx(1000.0 - 3.5 * 365.25, rel=1e-9)


def test_vimshottari_other_first_lord():
    # 1° into Bharani: Venus, 547.875 days (= 1.5 years) elapsed.
    vt = E.vimshottari(NAK + 1.0, 1000.0, 1000.0)
    assert vt.mahas[0].lord == "Venus"
    assert vt.mahas[0].start == pytest.approx(1000.0 - 1.5 * 365.25, rel=1e-9)
    assert [m.lord for m in vt.mahas] == ["Venus", "Sun", "Moon", "Mars", "Rahu",
                                          "Jupiter", "Saturn", "Mercury", "Ketu"]


def test_vimshottari_current_at_birth():
    vt = E.vimshottari(0.0, 1000.0, 1000.0)
    assert vt.current_md == "Ketu"
    assert vt.current_start == 1000.0
    assert vt.mahas[0].current and sum(m.current for m in vt.mahas) == 1
    assert vt.antars[0].lord == "Ketu"
    assert sum(a.current for a in vt.antars) == 1
    assert vt.antars[-1].end - vt.antars[0].start == pytest.approx(7 * 365.25, rel=1e-9)


def test_vimshottari_current_later():
    vt = E.vimshottari(0.0, 1000.0, 1000.0 + 26 * 365.25)  # inside Venus (7-27y)
    assert vt.current_md == "Venus"
    assert vt.antars[0].lord == "Venus"
    assert sum(a.current for a in vt.antars) == 1


def test_vimshottari_after_the_cycle():
    vt = E.vimshottari(0.0, 1000.0, 1000.0 + 121 * 365.25)
    assert vt.current_md is None
    assert vt.current_start == 0.0
    assert vt.antars == []
    assert not any(m.current for m in vt.mahas)


# ---------------------------------------------------------------- name tables and the sid frame

def test_bodies_derived_from_points():
    """BODIES is derived from POINTS (mover names, minus the table-only rows, plus the
    four asteroids); the byte-equality pin for that derivation."""
    assert E.BODIES == [
        ("Sun", swe.SUN), ("Moon", swe.MOON), ("Mercury", swe.MERCURY), ("Venus", swe.VENUS),
        ("Mars", swe.MARS), ("Jupiter", swe.JUPITER), ("Saturn", swe.SATURN),
        ("Uranus", swe.URANUS), ("Neptune", swe.NEPTUNE), ("Pluto", swe.PLUTO),
        ("Chiron", swe.CHIRON), ("N.Node", swe.MEAN_NODE),
        ("Lilith(mean)", swe.MEAN_APOG), ("Lilith(true)", swe.OSCU_APOG),
        ("Ceres", swe.CERES), ("Pallas", swe.PALLAS), ("Juno", swe.JUNO), ("Vesta", swe.VESTA),
    ]


def test_natal_chart_sid_property():
    nc = E.NatalChart(ayan=10.0, cusps=(),
                      points=[("Ascendant", 95.0), ("Moon", 5.0),
                              ("S.Node (mean)", 9.999999999999998)],
                      mean_node=0.0)
    # 9.999999999999998 is one ulp below the ayanamsa: the difference is a tiny
    # negative, and (tiny negative) % 360 rounds to exactly 360.0 — the corner the
    # normalization maps back to 0.0.
    assert nc.sid == {"Ascendant": 85.0, "Moon": 355.0, "S.Node (mean)": 0.0}
