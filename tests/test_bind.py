"""Binding a written element name to one element of a table (no model)."""
from freefall.bind import BOUND, AMBIGUOUS, DISABLED, MISSING, bind, nearby_text, option_labels, present, written_name
from freefall.elements import parse_table

W, H = 800, 600


def table(*els):
    return parse_table(dict(table="t1", frame_seq=1, frame=[W, H], elements=[dict(e) for e in els]))


def el(n, role, name="", *, x=10, y=10, w=80, h=20, **extra):
    d = dict(n=n, role=role, x=x, y=y, w=w, h=h, **extra)
    if name:
        d["title"] = name
    return d


def test_exact_name_binds_whatever_the_case_or_trailing_ellipsis():
    t = table(el(1, "AXButton", "Archive"), el(2, "AXButton", "Save As…", y=40), el(3, "AXButton", "Unarchive", y=70))
    b = bind("archive", t, "press")
    assert b.status == BOUND and b.n == 1 and b.element["title"] == "Archive"
    assert bind("Save As...", t, "press").n == 2
    assert bind("  Save   as ", t, "press").n == 2


def test_press_never_binds_a_partial_name():
    # "Archive" is not "Archive all": pressing the wrong one cannot be undone.
    t = table(el(1, "AXButton", "Archive all"), el(2, "AXButton", "Delete", y=40))
    b = bind("Archive", t, "press")
    assert b.status == MISSING and b.n is None
    assert b.candidates == (1,)  # worth asking the decider about, never bound here


def test_same_name_twice_in_different_places_is_ambiguous():
    t = table(el(1, "AXButton", "Archive", y=10), el(2, "AXButton", "Archive", y=200), el(3, "AXButton", "Reply", y=300))
    b = bind("Archive", t, "press")
    assert b.status == AMBIGUOUS and b.n is None and set(b.candidates) == {1, 2}


def test_role_decides_between_a_button_and_a_field_of_the_same_name():
    t = table(el(1, "AXTextField", "Search", w=200), el(2, "AXButton", "Search", x=300))
    assert bind("Search", t, "press").n == 2
    assert bind("Search", t, "type").n == 1
    assert bind("Search", t, "focus").n == 1


def test_nested_elements_with_one_name_are_one_target():
    # A row, its cell and its text carry the same name: the same place to click.
    t = table(
        el(1, "AXRow", "Invoice 4471", x=0, y=100, w=600, h=30),
        el(2, "AXCell", "Invoice 4471", x=0, y=100, w=400, h=30),
        el(3, "AXStaticText", "Invoice 4471", x=8, y=106, w=120, h=18),
    )
    b = bind("Invoice 4471", t, "press")
    assert b.status == BOUND and b.n == 1  # the row: the most pressable of the three


def test_type_allows_a_clear_partial_match_but_only_on_text_fields():
    t = table(el(1, "AXSearchField", "", placeholder="Search mail"), el(2, "AXButton", "Search settings", y=40),
              el(3, "AXTextField", "Subject", y=70))
    assert bind("Search", t, "type").n == 1
    assert bind("Subject", t, "type").n == 3
    # Two fields that both start with the word: not clear enough.
    t2 = table(el(1, "AXTextField", "Search mail"), el(2, "AXTextField", "Search contacts", y=40))
    assert bind("Search", t2, "type").status == AMBIGUOUS
    # An exact field name beats one that only starts with it.
    t3 = table(el(1, "AXTextField", "To"), el(2, "AXTextField", "To do title", y=40))
    assert bind("To", t3, "type").n == 1
    # Nothing to type into: a button of that name is not a field.
    assert bind("Search settings", t, "type").status == MISSING


def test_disabled_match_is_reported_not_pressed():
    t = table(el(1, "AXButton", "Send", enabled=False), el(2, "AXButton", "Cancel", y=40))
    b = bind("Send", t, "press")
    assert b.status == DISABLED and b.n is None and b.candidates == (1,)


def test_a_name_cut_by_the_prompt_still_binds():
    long_name = "Quarterly report for the northern region including all annexes and tables"
    t = table(el(1, "AXRow", long_name, w=700))
    shown = written_name(t.get(1))  # what the planner was shown
    assert len(shown) < len(long_name)
    assert bind(shown, t, "press").n == 1


def test_value_names_an_element_that_has_no_other_name():
    t = table(el(1, "AXStaticText", "", value="No search yet"), el(2, "AXTextField", "Query", value="Archive", y=40),
              el(3, "AXButton", "Archive", y=70))
    assert bind("No search yet", t, "press").n == 1
    # What the user typed into a field is not the field's name.
    assert bind("Archive", t, "press").n == 3


def test_present_reads_names_and_values():
    t = table(el(1, "AXStaticText", "", value="Message sent to Bob"), el(2, "AXButton", "Undo", y=40))
    assert present("Message sent", t) and present("undo", t)
    assert not present("Message failed", t)
    assert not present("", t)


def test_present_wants_the_words_whole_and_in_order():
    t = table(el(1, "AXButton", "Photos"), el(2, "AXStaticText", "", value="Message not sent!", y=40),
              el(3, "AXButton", "Sent Items", y=70))
    assert not present("To", t)  # "Photos" has the letters, not the word
    assert not present("Message sent", t)  # the screen says the opposite
    assert present("sent items", t) and present("Message not sent.", t) and present("not  sent", t)


def test_empty_or_missing_names():
    t = table(el(1, "AXButton", "OK"))
    assert bind("", t, "press").status == MISSING
    assert bind("Cancel", t, "press").status == MISSING and bind("Cancel", t, "press").candidates == ()
    assert bind("OK", None, "press").status == MISSING


def test_option_labels_are_distinct_and_say_where():
    t = table(
        el(1, "AXStaticText", "Invoice from Acme", x=10, y=100, w=300),
        el(2, "AXButton", "Archive", x=500, y=100),
        el(3, "AXStaticText", "Lunch on Thursday", x=10, y=140, w=300),
        el(4, "AXButton", "Archive", x=500, y=140),
    )
    labels = option_labels(t, (2, 4))
    assert len(set(labels)) == 2
    assert "Invoice from Acme" in labels[0] and "Lunch on Thursday" in labels[1]
    assert all(label.startswith('button "Archive"') for label in labels)
    assert "none" not in " ".join(labels).lower()  # presence is asked separately


def test_nearby_text_gives_the_gate_what_a_button_belongs_to():
    t = table(
        el(1, "AXStaticText", "", value="Delete 214 files permanently?", x=200, y=200, w=300),
        el(2, "AXButton", "Cancel", x=200, y=240),
        el(3, "AXButton", "OK", x=300, y=240),
        el(4, "AXButton", "Help", x=700, y=560),
    )
    near = nearby_text(t, 3, limit=2)
    assert "Delete 214 files permanently?" in near and "Cancel" in near and "Help" not in near
