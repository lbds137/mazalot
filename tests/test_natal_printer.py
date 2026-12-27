"""natal.py's hora-note plumbing, driven in-process over the real sky: E.hora is
made to raise a plain ChartError that ends without a period, so the note flows
through the engine's real _rulers -> sky_data/birth_sensitivity path (no fakes on
the engine calls). The reason belongs in the day/hour line only — a raw message
with a '|' or a newline would break the table's Markdown, and it repeats in every
shifted row. Chart data is conftest's made_up_chart and the failure text is
synthetic; all data made up (the repo's hard rule)."""
import json
import sys

import pytest

import natal
import engine as E
from conftest import gate_module, made_up_chart

gate_module(globals())

NOTE = "made-up planetary-hour failure, no dot"
NOTE_MULTILINE = "made-up note line one\nline two!"


def run_natal_with_hora_failure(tmp_path, monkeypatch, capsys, note=NOTE):
    """natal.main()'s stdout when E.hora raises a dot-less ChartError; everything
    else (sky_data, birth_sensitivity, the whole report) is the real machinery."""
    monkeypatch.setattr(sys, "argv", ["natal", "--chart", made_up_chart(tmp_path)])

    def boom(chart, ut):
        raise E.ChartError(note)

    monkeypatch.setattr(E, "hora", boom)
    natal.main()
    return capsys.readouterr().out


def test_hour_cells_show_the_short_note(tmp_path, monkeypatch, capsys):
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys)
    assert "Planetary hour" in out                      # the table is reached
    assert out.count("| no hour (see note) |") == 2     # chart row + the shifted row
    assert f"| {NOTE} |" not in out                     # never the raw message


def test_note_appears_once(tmp_path, monkeypatch, capsys):
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys)
    assert out.count(NOTE) == 1                         # the day/hour line only


def test_day_hour_line_supplies_the_period(tmp_path, monkeypatch, capsys):
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys)
    assert f"{NOTE}. The calendar says" in out          # the printer adds the boundary
    assert f"{NOTE} The calendar says" not in out       # it never relies on the engine's


def test_multiline_exclamation_note_is_collapsed(tmp_path, monkeypatch, capsys):
    # an embedded newline must not split the day/hour bullet, and a note that
    # already ends in terminal punctuation keeps it (no doubled period)
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys, note=NOTE_MULTILINE)
    assert "line one line two!" in out                  # the newline is collapsed away
    assert "line one\nline two" not in out              # the raw newline never reaches stdout
    assert "line two! The calendar says" in out         # '!' is terminal: no appended period


@pytest.mark.parametrize("note", ["", " \n "])
def test_blank_note_still_reads_as_a_failure(tmp_path, monkeypatch, capsys, note):
    # a failure with no text of its own is still a failure: neither an empty reason
    # nor the circumpolar wording, which would be a false claim about the Sun
    out = run_natal_with_hora_failure(tmp_path, monkeypatch, capsys, note=note)
    assert "no answer here: the calculation failed without giving a reason. The calendar says" in out
    assert out.count("| no hour (see note) |") == 2
    assert "circumpolar" not in out


@pytest.mark.parametrize("birth, said", [
    ("2000-01-01T12:00", "(Saturday), in the planetary hour"),
    ("2000-01-02T03:00", "(Saturday, though the calendar says Sunday), in the planetary hour"),   # before sunrise
])
def test_the_calendar_day_is_named_only_when_it_differs(tmp_path, monkeypatch, capsys, birth, said):
    path = made_up_chart(tmp_path)
    with open(path) as f:
        chart = json.load(f)
    chart["datetime_utc"] = birth
    with open(path, "w") as f:
        json.dump(chart, f)
    monkeypatch.setattr(sys, "argv", ["natal", "--chart", path])
    natal.main()
    assert said in capsys.readouterr().out
