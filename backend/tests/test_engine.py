from app.dojo.engine import advance, languages, scenarios, tactics
from app.dojo.levels import LEVELS


def test_call_always_ends_by_the_turn_limit():
    for level, rules in LEVELS.items():
        assert advance("bank_kyc", rules.max_turns, "stalled", 0.1, level) == ("close", True)


def test_sharing_a_secret_ends_the_call():
    assert advance("bank_kyc", 1, "shared", 0.9) == ("close", True)


def test_caller_branches_on_the_reply():
    used = ("authority",)
    assert advance("bank_kyc", 1, "refused", 0.1, 2, used) == ("urgency", False)
    assert advance("bank_kyc", 1, "stalled", 0.1, 2, used) == ("help", False)
    assert advance("bank_kyc", 1, "verified", 0.1, 2, used) == ("fear", False)


def test_expert_does_not_give_up_early():
    assert advance("bank_kyc", 3, "refused", 0.1, 2)[1] is True
    assert advance("bank_kyc", 3, "refused", 0.1, 4)[1] is False


def test_wavering_user_is_pushed_to_act():
    assert advance("bank_kyc", 1, "stalled", 0.8) == ("action", False)


def test_data_is_complete():
    for scenario in scenarios().values():
        assert set(scenario["opening"]) == set(languages())
        assert set(scenario["tactics"]) <= set(tactics())
