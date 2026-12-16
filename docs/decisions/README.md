# Decisions

Architecture and process decisions, one per file, as [MADR 4.0](https://adr.github.io/madr/)
records: `NNNN-short-title.md`, numbered in order. Copy [`template.md`](template.md) to start
one. A superseded record stays, with its status set to `superseded by NNNN`.

| No. | Decision | Status |
|---|---|---|
| [0001](0001-teach-with-kubejs-scripts.md) | Teach programming with KubeJS scripts | accepted |
| [0002](0002-minecraft-1-21-1-neoforge-curseforge.md) | Target Minecraft 1.21.1 with NeoForge, installed through CurseForge | accepted |
| [0003](0003-static-site-on-cloudflare-pages.md) | A plain static site on Cloudflare Pages | accepted |
| [0004](0004-seven-lessons.md) | Start with seven lessons, adding mob drops and repainting | accepted |
| [0005](0005-progress-in-one-browser.md) | Keep progress in one browser, with no account | accepted |
| [0006](0006-colour-highlighting-v1.md) | Colour the code in the editor from version 1 | superseded by [0026](0026-code-box-on-codemirror-5.md) |
| [0007](0007-one-hint-per-challenge.md) | Give each challenge one hint and no answer | accepted |
| [0008](0008-pixel-painter-for-vanilla-textures.md) | Paint new looks for vanilla items and blocks in the page | accepted |
| [0009](0009-learner-types-own-name.md) | The learner types his own name, kept in his browser | accepted |
| [0010](0010-share-as-base64-link.md) | Share mods as a base64url link | accepted |
| [0011](0011-mob-drops-use-entityevents-drops.md) | Mob drops use EntityEvents.drops, checked against the KubeJS 2101 source | accepted |
| [0012](0012-tests-with-node-test-and-a-browser-bench.md) | Unit tests with node --test; a Playwright browser bench outside CI | superseded by [0015](0015-browser-bench-in-ci.md) (CI part) |
| [0013](0013-ci-recipes-previews-and-a-test-workflow.md) | Previews from TimZander/ci-recipes; production deployed by a workflow after the tests | accepted |
| [0014](0014-owner-answers-open-questions.md) | The owner keeps every assumption in the change's open questions | accepted |
| [0015](0015-browser-bench-in-ci.md) | Run the browser bench in CI, with one pinned Playwright installed unsaved | accepted |
| [0016](0016-send-to-game-with-file-system-access.md) | "Send to game" writes lesson files straight into the profile folder | accepted |
| [0017](0017-stay-on-1-21-1-for-now.md) | Stay on Minecraft 1.21.1 for now, not 26.1.2 or 26.2 | accepted |
| [0018](0018-backup-replaces-review-holds-code-only.md) | Loading a backup replaces all work; a review link holds code and done marks only | accepted |
| [0019](0019-keep-data-and-a-backup-file.md) | Ask the browser to keep the site's data on the first save, and back up to one JSON file | accepted |
| [0020](0020-review-page-for-teachers.md) | A review link opens a read-only review page | accepted |
| [0021](0021-small-steps-and-the-hello-command-lessons.md) | Small steps: three /hello lessons after "Say hello", explore-more extras and a gentle nudge | accepted |
| [0022](0022-explore-more-links-to-the-kubejs-wiki.md) | "Explore more" links to the KubeJS wiki | accepted |
| [0023](0023-hello-lessons-use-basicpubliccommand.md) | The /hello lessons use basicPublicCommand, share one script file, and rely on /reload | accepted |
| [0024](0024-renumbering-moves-saved-work-and-links.md) | Renumbering lessons moves saved work once, and old links and backups follow their lesson | accepted |
| [0025](0025-first-send-to-game-with-a-grown-up.md) | The setup guide says to do the first "Send to game" with a grown-up | accepted |
| [0026](0026-code-box-on-codemirror-5.md) | The code box runs on CodeMirror 5, with matching and rainbow brackets | accepted |
| [0027](0027-concepts-explained-twice-and-a-section-bar.md) | Ideas are explained on the lesson and on a Concepts page; lessons get a section bar; lessons 3 and 8 get hands-on tries | accepted |
