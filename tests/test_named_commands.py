"""Grammar for lines that name their target: press "Name", type "Name" "text",
focus "Name", expect "text". The name is looked up when the line runs."""
from freefall.commands import MUTATING, NAMED_VERBS, Command, LineParser, Rejected, parse_all, parse_line


def named(line):
    return parse_line(line, named=True)


def test_press_and_click_by_name():
    p = named('press "Archive"')
    assert isinstance(p, Command) and p.verb == "name_press" and p.args == {"name": "Archive"}
    assert p.raw == 'press "Archive"' and p.as_written == 'press "Archive"'
    c = named("click 'Save As…'")
    assert c.verb == "name_press" and c.args["name"] == "Save As…"
    assert c.raw == 'press "Save As…"' and c.as_written == "click 'Save As…'"
    assert named('- press "Reply"').verb == named('`press "Reply"`').verb == "name_press"


def test_type_into_a_named_field_and_plain_type_still_works():
    t = named('type "To" "bob@example.com"')
    assert t.verb == "name_type" and t.args == {"name": "To", "text": "bob@example.com"}
    assert t.raw == 'type "To" "bob@example.com"'
    esc = named('type "Body" "He said \\"hi\\"\\nBye"')
    assert esc.args["text"] == 'He said "hi"\nBye'
    assert named(esc.raw).args == esc.args  # the canonical line round-trips
    # One quoted string is text for the focused field, as before.
    assert named('type "hello"').verb == "type" and named('type "hello"').args == {"text": "hello"}
    # Unescaped quotes inside one string are still one string.
    assert named('type "He said "hi" to me"').args == {"text": 'He said "hi" to me'}


def test_focus_and_expect():
    assert named('focus "Subject"').verb == "name_focus"
    e = named('expect "Message sent"')
    assert e.verb == "expect" and e.args == {"name": "Message sent", "present": True}
    gone = named('expect no "Draft"')
    assert gone.args == {"name": "Draft", "present": False} and gone.raw == 'expect no "Draft"'
    assert named("Expect the page to load") is None  # prose
    assert isinstance(named("expect the page"), Rejected)


def test_keys_are_unquoted_and_names_are_quoted():
    assert named("press return").verb == "press" and named("press cmd+s").args["keys"] == ["cmd", "s"]
    assert named('press "Delete"').verb == "name_press"  # the button, never the key


def test_bad_named_lines_are_rejected_with_a_reason():
    for line, why in [
        ('press ""', "needs a name"),
        ('press "Send" twice', "takes only a name"),
        ('type "To" bob', "quoted"),
        ('type "To" ""', "needs text"),
        ('focus "A" "B"', "takes only a name"),
        ('expect ""', "needs"),
        ('press "' + "x" * 300 + '"', "longer than"),
    ]:
        p = named(line)
        assert isinstance(p, Rejected) and why in p.reason, (line, p)


def test_names_need_a_client_with_element_tables():
    p = parse_line('press "Archive"')
    assert isinstance(p, Rejected) and "element table" in p.reason
    assert isinstance(parse_line('expect "Sent"'), Rejected)
    # A plain type line never needs one.
    assert parse_line('type "hello"').verb == "type"


def test_named_lines_change_the_world_and_stream_through_the_line_parser():
    assert NAMED_VERBS <= MUTATING and "expect" not in MUTATING
    out = LineParser(width=100, height=100, named=True).feed('press "Compose"\nexpect "To"\ntype "To" "bob"\n')
    assert [c.verb for c in out] == ["name_press", "expect", "name_type"]
    grid = LineParser(width=100, height=100, space="norm1000", named=True).feed('press "Compose"\nclick 500 500\n')
    assert grid[0].verb == "name_press" and (grid[1].args["x"], grid[1].args["y"]) == (50, 50)
    assert [c.verb for c in parse_all('focus "Q"\ndone "ok"', named=True)] == ["name_focus", "done"]
