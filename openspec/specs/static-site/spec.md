# static-site Specification

## Purpose
Keep the site simple to host and to change: static files in one folder, no build step, and
nothing loaded from anyone else's servers.

## Requirements

### Requirement: Site is static files in site/

The whole site SHALL be plain HTML, CSS and JavaScript files in the `site/` folder, served as
they are, with no build step.

#### Scenario: Serving the folder

- **WHEN** any static file server serves the `site/` folder as it is in the repository
- **THEN** every page and feature works

### Requirement: No third-party requests

The site SHALL load every file from its own origin and SHALL make no request to another host:
no CDN, fonts, analytics or trackers.

#### Scenario: Network log

- **WHEN** someone opens every page and presses every button with the browser's network log
  open
- **THEN** every request goes to the site's own host

### Requirement: Readable on a laptop

Every page SHALL be readable without horizontal scrolling at a browser width of 1024 pixels,
with body text at least 16 pixels high (the owner's answer to open question 4; ADR 0014).

#### Scenario: Laptop width

- **WHEN** a lesson page is shown 1024 pixels wide
- **THEN** no horizontal scroll bar appears and the body text is at least 16 pixels high

### Requirement: The home page links to the source code

The home page SHALL link to the site's public source repository on GitHub,
https://github.com/TimZander/minecraft-mod-learning, as a plain link that loads nothing until
it is followed.

#### Scenario: Finding the source

- **WHEN** someone opens the home page
- **THEN** its footer has a link to https://github.com/TimZander/minecraft-mod-learning, and
  the page makes no request to github.com
