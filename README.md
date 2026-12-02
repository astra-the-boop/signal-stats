# SignalStats
### Get activity statistics for your Signal group chat

---

## External dependencies:
- [Signal CLI](https://github.com/AsamK/signal-cli)

## Setup:
1. Set up Signal CLI (Log in / Link your phone number)
2. Get your account's phone number `signal-cli listAccounts`
3. Get your target group chat's ID `signal-cli -a [PHONE NUMBER] listGroups`
4. Edit `src/.env.example` to add the phone and group chat ID, then rename to `src/.env`
5. 