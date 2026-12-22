# Data model

The engine works with plain TypeScript objects. Nothing about players is stored between runs: browser storage holds settings, one-way codes and coach notes only.

```mermaid
classDiagram
  class FAPlayer {
    fan_id
    first
    last
    dob
    suspended
    teams
    parents
    fields
  }
  class ThrivePlayer {
    first
    last
    dob
    mandate
    teams
    fields
  }
  class Row {
    result
    confidence
    issue
    dq
    fan_id
    fa_name
    thrive_name
    fa_dob
    thrive_dob
    fa_teams
    thrive_teams
    expected_fa_teams
    fa_status
    mandate
    fa
    th
  }
  class Result {
    rows
    club_prefix
    teams
    staff
    staff_issues
  }
  class Staff {
    name
    role
    teams
  }
  class TeamMapping {
    thrive team to FA team or ignore
  }

  Result "1" o-- "many" Row : contains
  Row "1" --> "0..1" FAPlayer : fa
  Row "1" --> "0..1" ThrivePlayer : th
  Result "1" o-- "many" Staff : staff by team
  TeamMapping ..> Result : used to build
```

## Records

| Record | Built from | Notes |
| --- | --- | --- |
| `FAPlayer` | FA report | One per FAN ID. `teams` maps each FA team to its registration status. `fields` holds email, parent or carer, emergency contact and consent |
| `ThrivePlayer` | Thrive export | One per row. `teams` is the de-duplicated list from the comma separated cell. `fields` holds contacts, medical information and consents |
| `Row` | One pairing or one unpaired player | Carries the source records, so reports can reach any field without another lookup |
| `Staff` | A manager or assistant manager from the optional managers file | `kind` is manager, assistant or other, from the role text |
| `Result` | The whole reconciliation | `teams` maps a team label to a list of source and row, where source is Both, FA only, Thrive only or No FA needed (groups mapped to ignore) |
| Team mapping | Browser storage and defaults | A dictionary from Thrive team to FA team name, or to none for ignore |

## Optional field lookup

Thrive fields such as medical information are found by heading text, not position. Each logical field has a list of accepted headings, matched exactly, then by prefix, then by containment. This is what lets the tool cope with extra columns and the club's own wording such as *wwfc photography policy*. The lists are `THRIVE_FIELDS` and `FA_FIELDS` in `reconcile_core.ts`.

`THRIVE_OPTIONAL_ITEMS` ties each Thrive *Manage table columns* item to the fields it fills (one item, such as Medical, can add several columns) and to what the tool uses it for. `missing_thrive_items` uses it to tell the user exactly which items to add. `THRIVE_REQUIRED_ITEMS` does the same for the essential columns (Name, Date of birth, Teams).

When the export has no `Active mandates` column, every `ThrivePlayer.mandate` is `MANDATE_UNKNOWN`, so payment is reported as Unknown instead of everyone appearing unpaid.

## Result values

| Result | Level | Meaning |
| --- | --- | --- |
| Matched | ok | Exact name and date of birth, teams agree, nothing flagged |
| Matched (data quality) | warn | Same player, but a data quality flag applies |
| Matched (team differs) | warn | Same player, teams disagree or no active FA registration |
| Check match | warn | Probably the same person, name or date of birth differs |
| Thrive only | bad | Not found in the FA report |
| FA only | bad | Registered with the FA but not found in Thrive |
| Thrive only (expected) | info | Only in teams the mapping ignores, such as U4 to U6 and training groups. FA registration not needed; the mandate is still checked |
| FA only (not registered) | info | FA status is Cancelled or Transferred |
