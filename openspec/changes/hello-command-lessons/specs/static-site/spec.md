# static-site delta

## ADDED Requirements

### Requirement: The home page links to the source code

The home page SHALL link to the site's public source repository on GitHub,
https://github.com/TimZander/minecraft-mod-learning, as a plain link that loads nothing until
it is followed.

#### Scenario: Finding the source

- **WHEN** someone opens the home page
- **THEN** its footer has a link to https://github.com/TimZander/minecraft-mod-learning, and
  the page makes no request to github.com
