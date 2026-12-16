// The lessons, as data. Each lesson page (lessons/<n>.html) is drawn from its entry here.
//
// Text can hold `code` in backticks; the page shows it in a code font. Nothing here is ever
// inserted as HTML. "{unzip}" in a step becomes a link to the setup guide's unzip steps.
//
// Every KubeJS name the starter code uses was checked against the KubeJS source, branch 2101
// (github.com/KubeJS-Mods/KubeJS, commit ba1f722, gradle.properties mod_version=2101.7.2,
// minecraft_version=1.21.1, rhino_version=2101.2.7), because the KubeJS wiki is incomplete for
// 1.21 events:
// - PlayerEvents.loggedIn: plugin/builtin/event/PlayerEvents.java (LOGGED_IN, server side,
//   SimplePlayerKubeEvent). event.player: KubePlayerEvent.getPlayer().
// - player.tell(text): core/EntityKJS.java kjs$tell(Component); a string becomes a Component
//   through the Component type wrapper (BuiltinKubeJSPlugin, TextWrapper).
// - player.username: core/PlayerKJS.java kjs$getUsername().
// - ServerEvents.recipes and event.shaped(result, pattern, key): ServerEvents.java (RECIPES),
//   recipe/RecipesKubeEvent.java (shaped), schema data/minecraft/kubejs/recipe_schema/shaped.json
//   (keys result, pattern, key). Item ID strings become ItemStack/Ingredient through
//   ItemWrapper/IngredientWrapper.
// - StartupEvents.registry('item', ...) and event.create(id).displayName(name):
//   StartupEvents.java (REGISTRY), registry/BuilderBase.java displayName(Component). The item's
//   texture is kubejs:item/<id> (item/ItemBuilder.java baseTexture), which KubeJS loads from
//   kubejs/assets/kubejs/textures/item/<id>.png (KubeJSPaths.ASSETS, KubeFileResourcePack).
// - ItemEvents.rightClicked(item, ...): ItemEvents.java (RIGHT_CLICKED, targets an item ID).
// - player.potionEffects.add(effect, ticks, strength): core/LivingEntityKJS.java
//   kjs$getPotionEffects(), entity/EntityPotionEffectsJS.java add(Holder<MobEffect>, int, int);
//   the effect ID string becomes a Holder in script/KubeJSContext.java.
// - player.block.offset(x, y, z) and block.popItem(item): core/EntityKJS.java kjs$getBlock(),
//   level/LevelBlock.java offset(int, int, int) and popItem(ItemStack).
// - EntityEvents.drops(entity, ...) and event.addDrop(item): EntityEvents.java (ENTITY_DROPS),
//   entity/LivingEntityDropsKubeEvent.java addDrop(ItemStack); the added drops are copied back
//   into NeoForge's LivingDropsEvent in entity/KubeJSEntityEventHandler.java livingDrops().
// - player.give(item): core/PlayerKJS.java kjs$give(ItemStack).
// - ServerEvents.basicPublicCommand(name, ...): plugin/builtin/event/ServerEvents.java
//   (BASIC_PUBLIC_COMMAND); command/KubeJSCommands.java registers /<name> for every such handler,
//   for everyone, with any words after it in event.input (server/BasicCommandKubeEvent.java);
//   an error in the handler is shown as a failed command. /reload runs the scripts again and
//   NeoForge sends the new commands to players (MinecraftServer.java.patch).
// - A top-level let keeps its value between commands and starts again on /reload: every
//   server script runs in one scope, made again on reload (script/ScriptManager.java).
// - Explore more names only getters checked in core/PlayerKJS.java, LivingEntityKJS.java and
//   vanilla's Player/LivingEntity (Rhino reads getX()/isX() as x).
// Scripts stay inside what Rhino runs: let/const, arrow functions, plain for loops, 'quoted'
// strings joined with +; no backtick strings, classes, destructuring, ?. or async.

// The setup guide's test mod: a hello that already works, so the learner can check his setup
// before writing any code. It uses lesson 1's file name, so lesson 1's download replaces it.
export const TEST_MOD = {
  path: 'kubejs/server_scripts/lesson1_hello.js',
  code: [
    '// Your first mod! This runs every time a player joins the world.',
    'PlayerEvents.loggedIn(event => {',
    '  // Send a chat message to the player who joined.',
    "  event.player.tell('Hello! Your mods are working.')",
    '})',
    '',
  ].join('\n'),
};

// Where "Explore more" sends him to read more (ADR 0022).
const KUBEJS_WIKI = { href: 'https://kubejs.com', label: 'the KubeJS wiki' };

export const LESSONS = [
  {
    n: 1,
    title: 'Say hello',
    goal: 'Change the test mod from the setup guide so it says your own words, then your name.',
    ideas: [
      {
        name: 'Event',
        text: 'An event is something that happens in the game. `PlayerEvents.loggedIn` happens when a player joins a world. The code inside its curly brackets `{ }` runs each time.',
        scratch: { block: 'when green flag clicked', category: 'events' },
        more: [
          'Think of a doorbell. Nothing happens until someone presses it. Then it rings.',
          'An event works the same way. Your code waits. When the thing happens in the game, the code inside the curly brackets `{ }` runs.',
          '`PlayerEvents.loggedIn` is the doorbell for "a player joined". `event` is a note about what happened: `event.player` is the player who joined.',
          'KubeJS has many other events: when a block breaks, when an item is used, when a mob drops loot. You\'ll meet some of them in later lessons.',
        ],
        example: [
          '// Waits for a player to join.',
          'PlayerEvents.loggedIn(event => {',
          '  // Runs once each time someone joins.',
          '  event.player.tell(\'Welcome back!\')',
          '})',
        ].join('\n'),
      },
      {
        name: 'Joining text',
        text: 'A `+` between two pieces of text sticks them together. `\'Hello, \' + event.player.username` makes "Hello, " followed by your name.',
        scratch: { block: 'join (apple) (banana)', category: 'operators' },
        more: [
          'Text in code goes between quote marks: `\'Hello\'`. A piece of text is called a string, like beads on a string.',
          '`+` glues two strings into one longer string. `\'Ruby\' + \'Sword\'` makes `\'RubySword\'`. Did you see there is no space? The computer only glues what you give it. Put the space inside the quotes: `\'Ruby \' + \'Sword\'`.',
          'You can glue more than two: `\'a\' + \'b\' + \'c\'` makes `\'abc\'`.',
          'This is just like Scratch\'s join block, with the two pieces on either side of the `+`.',
        ],
        example: [
          'let words = \'Diamond \' + \'Pickaxe\'',
          '// words is now \'Diamond Pickaxe\'',
        ].join('\n'),
      },
    ],
    explanation: [
      'A KubeJS script is a text file. Minecraft reads it and does what it says.',
      '`event => { ... }` means: when this happens, do the things between the curly brackets. `event` holds facts about what just happened, like which player joined.',
      'Text goes between quote marks, like `\'Hello, \'`. The quotes tell JavaScript: these are words to show, not code to run.',
      '`event.player.tell(...)` sends a chat message that only that player sees. It is like Scratch\'s say block, but in the chat.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson1_hello.js',
        editable: true,
        starter: TEST_MOD.code,
      },
    ],
    steps: [
      'This is the test mod you tried in the setup guide. Change the words between the quote marks to your own welcome, like `\'Welcome back!\'`. Keep the quote marks.',
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip} It replaces the test mod.',
      'Start Minecraft from the CurseForge app and open your test world. Already in it? Type `/reload`, then leave the world and join it again.',
      'Look at the chat in the bottom-left corner. You should see your own words.',
    ],
    challenge: 'Make the welcome say your Minecraft name too.',
    hint: 'Read the idea "Joining text" again. Your name is `event.player.username`, and it goes outside the quote marks.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /username/,
    explore: {
      thing: '`event.player`',
      text: 'Your name is not the only thing `event.player` knows. Try some of these in your welcome:',
      tries: [
        '`event.player.health`: your health points (20 is full).',
        '`event.player.foodLevel`: how full your hunger bar is (20 is full).',
        '`event.player.x`, `event.player.y` and `event.player.z`: where you are.',
        '`event.player.xpLevel`: your experience level.',
        '`event.player.creative`: `true` in Creative mode, `false` if not.',
        "For example: `event.player.tell('Your health is ' + event.player.health)`",
      ],
      link: KUBEJS_WIKI,
    },
  },
  {
    n: 2,
    title: 'Your own command',
    goal: 'Make a chat command, /hello, that answers you whenever you type it.',
    ideas: [
      {
        name: 'Command',
        text: 'A command is something you type in the chat, starting with `/`. `ServerEvents.basicPublicCommand(\'hello\', ...)` makes a new one called `/hello`. The code inside its curly brackets runs each time someone types it.',
        scratch: { block: 'when [space] key pressed', category: 'events' },
        more: [
          'Minecraft already has commands, like `/time set day`. With KubeJS you can make your own.',
          '`ServerEvents.basicPublicCommand` takes two things. First the command\'s name, in quotes, without the `/`. Then the code to run, in curly brackets.',
          'Anyone in the world can use it. After you change the script, `/reload` loads the new version: no need to leave the world.',
          'It\'s like Scratch\'s "when key pressed" block, but the key is a word you type in chat.',
        ],
        example: [
          '// Makes /hello',
          'ServerEvents.basicPublicCommand(\'hello\', event => {',
          '  event.player.tell(\'You typed /hello!\')',
          '})',
        ].join('\n'),
      },
    ],
    explanation: [
      'In lesson 1, your message only came when you joined the world. Now it comes whenever you ask for it.',
      'The word in quotes, `\'hello\'`, is the command\'s name. In the chat, you type it with a `/` in front: `/hello`.',
      '`event.player` is the player who typed the command, so `event.player.tell(...)` answers just them.',
      'When you change the code, `/reload` loads it again, and the new answer is there the next time you type `/hello`. You can stay in your world the whole time.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson2_hello.js',
        editable: true,
        starter: [
          '// Your own chat command! This runs every time someone types /hello.',
          "ServerEvents.basicPublicCommand('hello', event => {",
          '  // Answer the player who typed it.',
          "  event.player.tell('Hello from my own command!')",
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Change the words between the quote marks to your own answer. Keep the quote marks.',
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'In your test world, press T to open the chat, and type `/reload`.',
      'Now type `/hello`. Your answer appears in the chat. Change the words again, Send to game, type `/reload` and then `/hello`: you can stay in your world the whole time.',
    ],
    challenge: 'Make a second command, `/bye`, that says goodbye.',
    hint: 'Copy the whole `ServerEvents.basicPublicCommand` part, from its first line to its last `})`. Then change the name and the words in the copy.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /basicPublicCommand\(\s*['"](?!hello['"])/,
    explore: {
      thing: '`event.input`',
      text: 'A command can read the words typed after it. `event.input` holds them: type `/hello pizza`, and `event.input` is `\'pizza\'`.',
      tries: [
        "Make the answer repeat your words: `event.player.tell('You said: ' + event.input)`. Then type `/hello pizza`.",
      ],
      link: KUBEJS_WIKI,
    },
  },
  {
    n: 3,
    title: 'A list of messages',
    goal: 'Make /hello say the next message from a list each time you type it.',
    ideas: [
      {
        name: 'List',
        text: 'A list holds many values in order, between square brackets `[ ]`, with commas between them. `messages[0]` is the first one: JavaScript lists start counting at 0, not 1 like Scratch lists.',
        scratch: { block: 'item (1) of [list]', category: 'lists' },
        more: [
          'A list is like a row of lockers. Each locker has a number on it and holds one thing.',
          'In JavaScript the first locker is number 0, not 1. So in `[\'red\', \'green\', \'blue\']`, `\'red\'` is at 0, `\'green\'` at 1 and `\'blue\'` at 2.',
          'To open a locker, write the list\'s name, then the number in square brackets: `colors[1]` is `\'green\'`.',
          '`colors.length` tells you how many lockers there are: 3. The last one is always at `length - 1`, here 2. Ask for a number past the end and the locker is empty: nothing is there.',
        ],
        example: [
          'let colors = [\'red\', \'green\', \'blue\']',
          '// colors[0] is \'red\', colors[2] is \'blue\'',
          '// colors.length is 3',
        ].join('\n'),
      },
      {
        name: 'Variable',
        text: 'A variable is a box with a name that holds a value. `let next = 0` makes a box called `next` holding 0. `next = next + 1` puts 1 more in it.',
        scratch: { block: 'change [next] by (1)', category: 'variables' },
        more: [
          'A variable is a box with a name on it. `let next = 0` makes a box called `next` and puts 0 inside.',
          '`next = next + 1` looks strange: how can something be itself plus one? The `=` doesn\'t mean "is the same as". It means "put into".',
          'The computer reads it in two steps. First it works out the right side: it looks in the box, finds 0, and adds 1. That makes 1. Then it puts the answer in the box on the left. Now `next` holds 1.',
          'Run it again and it finds 1, makes 2, and puts 2 in the box. It\'s Scratch\'s "change by 1" block.',
        ],
        example: [
          'let next = 0',
          'next = next + 1',
          '// next is now 1',
          'next = next + 1',
          '// next is now 2',
        ].join('\n'),
      },
    ],
    explanation: [
      '`messages` is a list of three messages. `next` says which one comes next: 0 for the first, 1 for the second, 2 for the third.',
      '`messages.length` is how many messages the list has: 3. After the third message, `next` is 3, and there is no `messages[3]`. So the `if` puts `next` back to 0, and the list starts again.',
      '`messages` and `next` are made outside the command, so they keep their values from one `/hello` to the next. `/reload` starts them again from the beginning.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson2_hello.js',
        editable: true,
        starter: [
          '// A list of messages: in square brackets, with commas between them.',
          "let messages = ['Hello!', 'Nice to see you!', 'Ready to build?']",
          '// Which message comes next. Lists start counting at 0.',
          'let next = 0',
          '',
          '// This runs every time someone types /hello.',
          "ServerEvents.basicPublicCommand('hello', event => {",
          '  // Say the message at position "next" in the list.',
          '  event.player.tell(messages[next])',
          '  // Move on to the next message.',
          '  next = next + 1',
          "  // Like Scratch's if-then block: after the last message, go back to the first.",
          '  if (next >= messages.length) {',
          '    // 0 is the first message.',
          '    next = 0',
          '  }',
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Change the three messages to your own. Keep each one in quote marks, with commas between them.',
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip} It replaces lesson 2\'s command.',
      'In your test world, type `/reload`.',
      'Type `/hello` four times. You should see your three messages in order, and then the first one again.',
      'Now try a fixed number. In the code, change `messages[next]` to `messages[1]`. Press Send to game (or Download again), type `/reload`, then type `/hello` a few times. It says your second message every time: position 1 is the second one.',
      'Change it to `messages[0]`. Send it, type `/reload` and then `/hello`. Now it is always your first message.',
      'Change it to `messages[5]`. Send it, type `/reload` and then `/hello`. Your list has no position 5, so nothing is there: the chat says `null`, which is JavaScript\'s word for "nothing".',
      'Put it back to `messages[next]`, send it and type `/reload`. Now `/hello` goes through your list again.',
    ],
    challenge: 'Make `/hello` also say how many times you have typed it, like "That was hello number 4!".',
    hint: 'Make a second variable that starts at 0 and only ever counts up. Join it to your words with `+`, like your name in lesson 1.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /tell\([^)]*\+/,
    explore: {
      thing: 'the list `messages`',
      text: 'Lists can do more than hold things in order. Try these inside the command:',
      tries: [
        "`messages.push('See you later!')` adds a message to the end of the list. Inside the command, the list grows each time!",
        "`messages.indexOf('Ready to build?')` gives the position of a message: 2.",
      ],
      link: KUBEJS_WIKI,
    },
  },
  {
    n: 4,
    title: 'A surprise message',
    goal: 'Make /hello pick one of your messages at random.',
    ideas: [
      {
        name: 'Random number',
        text: '`Math.random()` gives a different number between 0 and 1 every time, like 0.25 or 0.8. It is never quite 1.',
        scratch: { block: 'pick random (1) to (10)', category: 'operators' },
        more: [
          '`Math.random()` is like a spinner that can stop anywhere between 0 and 1. It might give 0.1, or 0.73, or 0.5. It can give exactly 0, but never quite 1.',
          'A number between 0 and 1 isn\'t much use on its own. So we stretch it: multiply it by 3 and it lands anywhere between 0 and 3 (but never quite 3).',
          'Each time the code runs, you get a new spin. That\'s why `/hello` can surprise you.',
          'Scratch\'s "pick random" block does the stretching for you. In JavaScript you do it yourself.',
        ],
        example: [
          'let spin = Math.random()',
          '// spin is something like 0.62',
          'let bigger = Math.random() * 3',
          '// bigger is between 0 and 3, like 1.86',
        ].join('\n'),
      },
      {
        name: 'Rounding down',
        text: '`Math.floor(...)` rounds a number down to a whole number: `Math.floor(2.7)` is 2.',
        scratch: { block: '(floor) of ( )', category: 'operators' },
        more: [
          '`Math.floor` chops off everything after the dot. `Math.floor(1.86)` is 1. `Math.floor(0.2)` is 0. `Math.floor(2.99)` is still 2: it never rounds up.',
          'Why chop? List positions are whole numbers: there is a `messages[1]` but no `messages[1.86]`.',
          'So `Math.floor(Math.random() * 3)` gives 0, 1 or 2: exactly the positions in a list of 3. The `* 3` matches the list\'s length, which is why lesson 4 uses `messages.length` there.',
          'Think of the floor of a room: you always land on the floor below you.',
        ],
        example: [
          'Math.floor(2.7)',
          '// 2',
          'Math.floor(Math.random() * 3)',
          '// 0, 1 or 2',
        ].join('\n'),
      },
    ],
    explanation: [
      'These are your three messages from lesson 3. This time `/hello` picks one at random.',
      '`Math.random() * messages.length` is a number from 0 up to (but not) 3. Rounded down, it is 0, 1 or 2: a position in the list.',
      '`pick` is a variable, like the ones in lesson 3, that holds the position for this one `/hello`. The same message can come twice in a row, just like rolling the same number on a dice.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson2_hello.js',
        editable: true,
        starter: [
          '// Your messages from lesson 3.',
          "let messages = ['Hello!', 'Nice to see you!', 'Ready to build?']",
          '',
          '// This runs every time someone types /hello.',
          "ServerEvents.basicPublicCommand('hello', event => {",
          '  // Pick a random position in the list: 0, 1 or 2.',
          '  let pick = Math.floor(Math.random() * messages.length)',
          '  // Say the message at that position.',
          '  event.player.tell(messages[pick])',
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Put your own messages in the list. You can add more: each in quote marks, with commas between them.',
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'In your test world, type `/reload`.',
      'Type `/hello` again and again. Each time you get one of your messages, picked at random.',
    ],
    challenge: 'Make a dice: a second command, `/roll`, that says a number from 1 to 6.',
    hint: '`Math.random() * 6` is a number from 0 up to (but not) 6. Round it down, then add 1. You can join a number to words with `+`.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /['"]roll['"]/,
    explore: {
      thing: '`Math`',
      text: '`Math` has more tools for numbers. Try them in a message:',
      tries: [
        '`Math.round(2.5)` rounds to the nearest whole number: 3.',
        '`Math.max(4, 9)` gives the bigger of two numbers: 9.',
      ],
      link: KUBEJS_WIKI,
    },
  },
  {
    n: 5,
    title: 'Your own recipe',
    goal: 'Add a crafting recipe that turns nine dirt into a diamond.',
    ideas: [
      {
        name: 'IDs: names for things',
        text: 'Every item has an ID, like `\'minecraft:dirt\'`. The part before the colon says who made it (Minecraft); the part after is its name. Press F3+H in the game to see IDs on items.',
        scratch: { block: 'switch costume to (costume2)', category: 'looks' },
        more: [
          'You might call it "dirt", but someone else\'s game might be in French. So Minecraft gives everything an ID that never changes.',
          'An ID has two parts with a colon between them. Before the colon is the namespace: who made it. After the colon is the thing\'s name, in small letters, with `_` instead of spaces.',
          'Things from Minecraft start with `minecraft:`. Things you make with KubeJS start with `kubejs:`. Other mods use their own names.',
          'Press F3+H in the game, then hover over an item: its ID shows under its name.',
        ],
        example: [
          '\'minecraft:oak_log\'',
          '\'minecraft:diamond_sword\'',
          '\'kubejs:ruby\'',
        ].join('\n'),
      },
      {
        name: 'A letter that stands for something',
        text: 'In the pattern, `D` stands for dirt. The part after the pattern, the key, says what each letter means.',
        scratch: { block: 'set [my variable] to (0)', category: 'variables' },
        more: [
          'A recipe pattern is a little picture of the crafting grid, made of letters. Each string is one row.',
          'The letters don\'t mean anything on their own. The key gives them meaning: `{ D: \'minecraft:dirt\' }` says "wherever you see D, put dirt".',
          'A space in the pattern means an empty square.',
          'You choose the letters. `S` for stick and `I` for iron is easy to remember. It\'s like a Scratch variable: a short name that holds something bigger.',
        ],
        example: [
          '// Two rows: an empty square, then I, then empty.',
          '[\' I \', \' S \']',
          '// The key says what I and S are.',
          '{ I: \'minecraft:iron_ingot\', S: \'minecraft:stick\' }',
        ].join('\n'),
      },
    ],
    explanation: [
      '`ServerEvents.recipes` happens when Minecraft loads its recipes. Inside it, `event.shaped(...)` adds a recipe where the shape matters.',
      'It needs three things, in order, with commas between them: what you get, the pattern, and the key.',
      'The pattern is a list of rows, top to bottom, like the crafting grid. Each row is text in quotes, with one letter per square. A space means an empty square.',
      'Picking an item by its ID is like picking a costume from Scratch\'s dropdown: you pick it by its name.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson5_recipe.js',
        editable: true,
        starter: [
          '// This runs when Minecraft loads its recipes.',
          'ServerEvents.recipes(event => {',
          '  // A shaped recipe: what you get, then the pattern, then what each letter means.',
          "  event.shaped('minecraft:diamond', [",
          "    'DDD', // top row of the crafting grid",
          "    'DDD', // middle row",
          "    'DDD'  // bottom row",
          '  ], { // the key: which item each letter stands for',
          '    // D means a dirt block.',
          "    D: 'minecraft:dirt'",
          '  })',
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'In your test world, type `/reload` and press Enter.',
      'Open a crafting table and fill all nine squares with dirt.',
      'A diamond should appear on the right. Take it!',
    ],
    challenge: 'Change the recipe so three apples in a row make a golden apple.',
    hint: 'A pattern can have just one row. Pick a new letter for the apple, and say what it means in the key.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /golden_apple/,
  },
  {
    n: 6,
    title: 'Make an item',
    goal: 'Add a brand-new item to Minecraft: a ruby, with its own picture.',
    ideas: [
      {
        name: 'Making something new',
        text: '`event.create(\'ruby\')` makes a new item. Its full ID is `kubejs:ruby`. This happens while Minecraft starts, so it goes in `startup_scripts` and needs a restart.',
        scratch: { block: 'create clone of (myself)', category: 'control' },
        more: [
          'Most scripts change the game while it runs. Making a new item is different: Minecraft needs to know every item before the world loads.',
          'That\'s why this code is in a startup script and runs while Minecraft starts. After you change it, close Minecraft and start it again; `/reload` isn\'t enough.',
          '`event.create(\'ruby\')` makes the item and gives back something you can keep setting up, one dot at a time: `.displayName(\'Ruby\')` gives it the name you see.',
          'Like making a clone in Scratch, your new thing behaves like an item without you building all of that yourself.',
        ],
        example: [
          'StartupEvents.registry(\'item\', event => {',
          '  // A new item with the ID kubejs:pebble',
          '  event.create(\'pebble\').displayName(\'Pebble\')',
          '})',
        ].join('\n'),
      },
      {
        name: 'A picture for it',
        text: 'An item\'s picture is a 16 by 16 pixel image called a texture. KubeJS finds it by the item\'s name: `ruby` uses `textures/item/ruby.png`.',
        scratch: { block: 'switch costume to (costume1)', category: 'looks' },
        more: [
          'A texture is a tiny picture: 16 squares across and 16 down. Each square is one pixel.',
          'KubeJS finds the picture by the item\'s name. An item called `pebble` looks for `kubejs/assets/kubejs/textures/item/pebble.png`.',
          'If the picture is missing, Minecraft shows a purple and black checkerboard. That means "I couldn\'t find the picture".',
          'See-through pixels are fine: they show what\'s behind the item. It\'s like a Scratch costume, but much smaller.',
        ],
        example: [
          '// Item:    kubejs:pebble',
          '// Picture: kubejs/assets/kubejs/textures/item/pebble.png',
        ].join('\n'),
      },
    ],
    explanation: [
      '`StartupEvents.registry(\'item\', ...)` happens when Minecraft makes its list of items. It runs once, when the game starts.',
      'The dot in `.displayName(\'Ruby\')` adds a detail to the new item: the name you see when you hover over it.',
      'Your download has two files: the script, and the ruby picture in `kubejs/assets/kubejs/textures/item/`.',
    ],
    files: [
      {
        path: 'kubejs/startup_scripts/lesson6_ruby.js',
        editable: true,
        starter: [
          '// This runs when Minecraft starts, while it makes its list of items.',
          "StartupEvents.registry('item', event => {",
          '  // Make a new item called ruby (its full ID is kubejs:ruby), named Ruby in the game.',
          "  event.create('ruby').displayName('Ruby')",
          '})',
          '',
        ].join('\n'),
      },
      {
        path: 'kubejs/assets/kubejs/textures/item/ruby.png',
        image: 'assets/ruby.png',
        base64: 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAEG0lEQVR4AQEQBO/7AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXAoU/1wKFP9cChT/XAoU/1wKFP9cChT/XAoU/1wKFP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFwKFP/wSlz/8Epc///Q1v/wSlz/0Bwy/9AcMv/QHDL/jhAj/1wKFP8AAAAAAAAAAAAAAAAAAAAAAAAAAABcChT/8Epc///Q1v//0Nb/8Epc/9AcMv/QHDL/0Bwy/9AcMv+OECP/jhAj/1wKFP8AAAAAAAAAAAAAAAAAXAoU//BKXP/wSlz/8Epc//BKXP/QHDL/0Bwy/9AcMv/QHDL/0Bwy/44QI/+OECP/jhAj/1wKFP8AAAAAAAAAAABcChT/XAoU/1wKFP9cChT/XAoU/1wKFP9cChT/XAoU/1wKFP9cChT/XAoU/1wKFP9cChT/XAoU/wAAAAAAAAAAAFwKFP/QHDL/0Bwy//BKXP/QHDL/0Bwy/9AcMv/QHDL/0Bwy/9AcMv+OECP/jhAj/44QI/9cChT/AAAAAAAAAAAAAAAAAFwKFP/QHDL/8Epc/9AcMv/QHDL/0Bwy/9AcMv/QHDL/0Bwy/44QI/+OECP/XAoU/wAAAAAAAAAAAAAAAAAAAAAAAAAAAFwKFP/QHDL/8Epc/9AcMv/QHDL/0Bwy/9AcMv+OECP/jhAj/1wKFP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFwKFP/QHDL/0Bwy/9AcMv/QHDL/0Bwy/44QI/9cChT/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFwKFP/QHDL/0Bwy/9AcMv+OECP/XAoU/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFwKFP/QHDL/jhAj/1wKFP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFwKFP9cChT/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcBtpoCrIv8AAAAABJRU5ErkJggg==',
      },
    ],
    steps: [
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'Close Minecraft completely, then start it again from the CurseForge app. Startup scripts only load when the game starts.',
      'Open your test world and type `/give @s kubejs:ruby`. (In Creative you can also search for "Ruby" in your inventory.)',
      'You should get a red gem called Ruby, with the picture from this page.',
    ],
    challenge: 'Add a second item called Sapphire. Until it has a picture, it will look purple and black: that is Minecraft\'s "missing picture" look.',
    hint: 'Every new item needs its own `event.create(...)` line, with its own ID in lower-case letters.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /sapphire/i,
  },
  {
    n: 7,
    title: 'Magic wand',
    goal: 'Turn a stick into a magic wand that makes you jump really high.',
    ideas: [
      {
        name: 'An event for one item',
        text: 'The first thing in `ItemEvents.rightClicked(...)` picks which item to listen for. This one only runs when you right-click while holding a stick.',
        scratch: { block: 'when this sprite clicked', category: 'events' },
        more: [
          'Some events can listen for just one thing. `ItemEvents.rightClicked` can listen for every item, or only one.',
          'Put an item\'s ID first, and the code only runs when you right-click holding that item. Holding anything else, nothing happens.',
          'This is like Scratch\'s "when this sprite clicked": it only reacts when you click that sprite, not the others.',
          'You can make different events for different items, each doing its own thing.',
        ],
        example: [
          '// Only for a bone.',
          'ItemEvents.rightClicked(\'minecraft:bone\', event => {',
          '  event.player.tell(\'Woof!\')',
          '})',
        ].join('\n'),
      },
      {
        name: 'Numbers as inputs',
        text: 'Numbers tell the code how much. `200` is how long the effect lasts, in ticks. Minecraft has 20 ticks every second, so 200 ticks is 10 seconds.',
        scratch: { block: 'wait (1) seconds', category: 'control' },
        more: [
          'Many things in code need to be told "how much". You give them numbers, in the round brackets, with commas between them.',
          'The order matters. In `potionEffects.add(\'minecraft:night_vision\', 600, 0)` the first number, 600, is how long, and the second, 0, is how strong (0 is level I).',
          'Minecraft counts time in ticks: 20 ticks every second. So 600 ticks is 600 ÷ 20 = 30 seconds.',
          'Scratch\'s "wait 1 seconds" works the same way: the number in the bubble says how much.',
        ],
        example: [
          '// Night vision for 30 seconds (600 ticks), level I.',
          'event.player.potionEffects.add(\'minecraft:night_vision\', 600, 0)',
        ].join('\n'),
      },
    ],
    explanation: [
      '`event.player.potionEffects.add(...)` gives the player an effect, like drinking a potion.',
      'It takes three inputs: which effect, how many ticks it lasts, and how strong it is. Strength starts at 0, so `2` means Jump Boost III.',
      'Code inside the curly brackets runs from top to bottom, one line after another, just like a stack of Scratch blocks.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson7_wand.js',
        editable: true,
        starter: [
          '// This runs when a player right-clicks while holding a stick.',
          "ItemEvents.rightClicked('minecraft:stick', event => {",
          '  // Give the player Jump Boost for 200 ticks (10 seconds), at strength 2.',
          "  event.player.potionEffects.add('minecraft:jump_boost', 200, 2)",
          '  // Tell the player what happened.',
          "  event.player.tell('Boing!')",
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'In your test world, type `/reload`. Then type `/give @s minecraft:stick` to get a stick.',
      'Hold the stick, point at the sky and right-click.',
      'You should see "Boing!" in the chat and a jump icon in the top-right corner. Press space: you jump really high!',
    ],
    challenge: 'Make your wand also make you run fast.',
    hint: 'Add another `potionEffects.add` line. The speed effect\'s ID is `minecraft:speed`.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /minecraft:speed/,
  },
  {
    n: 8,
    title: 'Item rain',
    goal: 'Make diamonds rain from the sky when you right-click with a feather.',
    ideas: [
      {
        name: 'Loop',
        text: 'A `for` loop runs the code inside it again and again. This one runs 10 times.',
        scratch: { block: 'repeat (10)', category: 'control' },
        more: [
          'Imagine writing the same line 10 times. Boring! And if you want 50, that\'s 50 lines.',
          'A loop says it once and repeats it for you. A `for` loop has three parts in its round brackets, with `;` between them: where the counter starts, when to keep going, and how it changes each turn.',
          'Everything inside the curly brackets `{ }` runs once per turn. When the test is false, the loop stops and the code after it runs.',
          'It\'s Scratch\'s "repeat" block. The number of turns is in the test.',
        ],
        example: [
          '// Gives you 3 eggs, one each turn.',
          'for (let i = 0; i < 3; i++) {',
          '  event.player.give(\'minecraft:egg\')',
          '}',
        ].join('\n'),
      },
      {
        name: 'The loop\'s counter',
        text: '`let i = 0` makes a variable called `i` (variables came in lesson 3) that starts at 0. `i++` adds 1 to it after each turn. `i < 10` means: keep going while `i` is less than 10.',
        scratch: { block: 'change [i] by (1)', category: 'variables' },
        more: [
          '`i` is a normal variable, just like `next` in lesson 3. Programmers often call loop counters `i`, short for "index".',
          'Here\'s one loop, turn by turn, for `i < 3`: `i` is 0, and 0 < 3 is true, so the inside runs. Then `i++` makes it 1. 1 < 3: runs again. 2 < 3: runs again. Then `i` is 3, and 3 < 3 is false, so the loop stops.',
          'So it ran 3 times, with `i` being 0, 1 and 2. `i++` is a short way to write `i = i + 1`.',
          'Because `i` changes each turn, you can use it inside the loop to do something a little different every time.',
        ],
        example: [
          'for (let i = 0; i < 3; i++) {',
          '  // i is 0, then 1, then 2',
          '  let spot = event.player.block.offset(i, 2, 0)',
          '}',
        ].join('\n'),
      },
    ],
    explanation: [
      '`let spot = ...` makes a variable called `spot`, like the ones in lesson 3.',
      '`event.player.block` is the block where the player stands. `.offset(i - 5, 6, 0)` moves from there: `i - 5` blocks to the side, 6 blocks up.',
      'Because `i` is different each time round the loop, each diamond lands in a different spot: from 5 blocks one way to 4 blocks the other way.',
      '`spot.popItem(...)` drops an item at that spot, as if a block broke there.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson8_rain.js',
        editable: true,
        starter: [
          '// This runs when a player right-clicks while holding a feather.',
          "ItemEvents.rightClicked('minecraft:feather', event => {",
          '  // Repeat 10 times. i counts 0, 1, 2 ... up to 9.',
          '  for (let i = 0; i < 10; i++) {',
          '    // Find the spot i - 5 blocks to the side and 6 blocks above the player.',
          '    let spot = event.player.block.offset(i - 5, 6, 0)',
          '    // Drop a diamond there. It falls like rain.',
          "    spot.popItem('minecraft:diamond')",
          '  }',
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'In your test world, type `/reload`. Then type `/give @s minecraft:feather` to get a feather.',
      'Stand outside, with open sky above you. Hold the feather and right-click.',
      'You should see a line of 10 diamonds fall around you.',
    ],
    challenge: 'Make it rain 30 apples instead.',
    hint: 'The number in `i < 10` decides how many times the loop runs.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /<\s*30\b/,
    explore: {
      thing: 'the equation `i - 5`',
      text: 'The numbers in `offset(...)` can be little equations. Change them and the rain changes shape. Try these one at a time, in place of `offset(i - 5, 6, 0)`:',
      tries: [
        '`offset(i * 2 - 10, 6, 0)`: you see the same 10 diamonds, spread twice as wide, with a gap between each one.',
        '`offset(i, i, 0)`: you see a diagonal line of diamonds going up from your feet, like a staircase.',
        '`offset(i - 5, 6 + i, 0)`: you see a sloped line. The high end has further to fall, so it lands last.',
        '`offset(i - 5, 6 + Math.floor(Math.random() * 5), 0)`: each diamond starts at a random height, 6 to 10 blocks up, so they land one after another, like real rain. Random numbers came in lesson 4.',
      ],
      link: KUBEJS_WIKI,
    },
  },
  {
    n: 9,
    title: 'Mob drops',
    goal: 'Make zombies sometimes drop an emerald when they die.',
    ideas: [
      {
        name: 'If',
        text: '`if (...) { ... }` runs the code inside only when the test in the round brackets is true. You saw one in lesson 3\'s code.',
        scratch: { block: 'if <> then', category: 'control' },
        more: [
          'An `if` is a question with a yes-or-no answer. If the answer is yes (true), the code inside the curly brackets runs. If no (false), it\'s skipped.',
          'The question goes in the round brackets: `if (count > 3)` asks "is count more than 3?"',
          'You can add `else { ... }` after it: code that runs only when the answer is no. Like Scratch\'s "if then else" block.',
          'Lesson 3\'s code had one: `if (next >= messages.length)` started the list again.',
        ],
        example: [
          'if (event.player.health < 5) {',
          '  event.player.tell(\'Careful, you are hurt!\')',
          '} else {',
          '  event.player.tell(\'You are fine.\')',
          '}',
        ].join('\n'),
      },
      {
        name: 'Comparing numbers',
        text: '`roll < 0.5` asks: is the number in `roll` less than 0.5? The answer is either true or false.',
        scratch: { block: '( ) < (50)', category: 'operators' },
        more: [
          'A comparison asks a question about two numbers. The answer is always `true` or `false`.',
          '`<` means less than. `>` means greater than. `<=` and `>=` also count "the same". `===` asks "exactly the same?"',
          'Watch out: one `=` puts a value in a box. Three `===` compare. Mixing them up is a common mistake.',
          'Here\'s a trick with random numbers (from lesson 4): `Math.random()` is less than 0.5 about half the time. Less than 0.1 is about one time in ten. So the number you compare with sets how often something happens.',
        ],
        example: [
          'let roll = Math.random()',
          '// About 1 time in 4:',
          'if (roll < 0.25) {',
          '  event.player.tell(\'Lucky!\')',
          '}',
        ].join('\n'),
      },
    ],
    explanation: [
      '`EntityEvents.drops(\'minecraft:zombie\', ...)` happens when a zombie dies and Minecraft works out what it drops.',
      '`Math.random()` gives a number between 0 and 1, as in lesson 4. It is less than 0.5 about half the time, so the test is true about half the time, like Scratch\'s pointy green blocks.',
      '`event.addDrop(...)` adds one more item to what the zombie drops. Its normal drops still happen too.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson9_drops.js',
        editable: true,
        starter: [
          '// This runs when a zombie dies, while Minecraft works out what it drops.',
          "EntityEvents.drops('minecraft:zombie', event => {",
          '  // Pick a random number between 0 and 1.',
          '  let roll = Math.random()',
          '  // If the number is less than 0.5 (about half the time) ...',
          '  if (roll < 0.5) {',
          '    // ... add an emerald to what the zombie drops.',
          "    event.addDrop('minecraft:emerald')",
          '  }',
          '})',
          '',
        ].join('\n'),
      },
    ],
    steps: [
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'In your test world, type `/reload`.',
      'Type `/summon minecraft:zombie ~ ~ ~3` four times to make four zombies. Then type `/kill @e[type=minecraft:zombie]`.',
      'Look where the zombies were: about half of them should have dropped a green emerald.',
    ],
    challenge: 'Make creepers drop a cake now and then.',
    hint: 'Copy the whole `EntityEvents.drops` part and change the mob and the item. A creeper\'s ID is `minecraft:creeper`.',
    // A pattern the challenge's answer matches; no later lesson's starter may (ADR 0021).
    answer: /creeper|cake/,
  },
  {
    n: 10,
    title: 'Repaint Minecraft',
    goal: 'Paint a new look for a Minecraft item or block, and get one when you join.',
    ideas: [
      {
        name: 'Going through a list',
        text: 'A `for` loop (from lesson 8) can go through a list (from lesson 3) one item at a time: `i` counts from 0 up to `repainted.length`, and `repainted[i]` is the item for that turn.',
        scratch: { block: 'repeat (length of [list])', category: 'control' },
        more: [
          'A list and a loop make a great team. The loop\'s counter can be the locker number.',
          'Start `i` at 0, the first position. Keep going while `i < list.length`: that stops right after the last position. Then `list[i]` is a different item each turn.',
          'If the list grows, the loop grows with it, because it uses `.length`. You don\'t have to change any numbers.',
          'It\'s like Scratch\'s "repeat (length of list)" with "item (counter) of list" inside.',
        ],
        example: [
          'let foods = [\'minecraft:apple\', \'minecraft:bread\']',
          'for (let i = 0; i < foods.length; i++) {',
          '  // First the apple, then the bread.',
          '  event.player.give(foods[i])',
          '}',
        ].join('\n'),
      },
    ],
    explanation: [
      'Pick a Minecraft item or block in the painter and draw its new look. Each picture is 16 by 16 pixels, like the real ones.',
      'When you press Download, every picture you painted goes into the zip, at the path that replaces Minecraft\'s own picture.',
      'The script gives you one of each item in its list when you join, so you can see your work straight away. `repainted` is a list, like the messages in lesson 3.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson10_repaint.js',
        editable: true,
        starter: [
          '// This runs every time a player joins the world.',
          'PlayerEvents.loggedIn(event => {',
          '  // A list of the items you repainted. Add more IDs, with commas between them.',
          "  let repainted = ['minecraft:diamond']",
          '  // Go through the list, one item at a time.',
          '  for (let i = 0; i < repainted.length; i++) {',
          '    // Give the player one of item number i from the list.',
          '    event.player.give(repainted[i])',
          '  }',
          '})',
          '',
        ].join('\n'),
      },
    ],
    painter: true,
    steps: [
      'Choose an item or block in the painter, and paint its new look.',
      'Press Send to game. No Send to game button? Press Download and put the zip\'s `kubejs` folder into your profile folder: {unzip}',
      'If Minecraft is open, press F3+T to reload pictures (or restart Minecraft). Then type `/reload` and leave and join your test world.',
      'You should get one of each item in the list, and everything you repainted should have your new look.',
    ],
    challenge: 'Repaint a second thing, and add it to your list so you get one when you join.',
    hint: 'Each ID in the list goes in quotes, with a comma between them, like `[\'a\', \'b\']`. The painter shows each choice\'s ID.',
  },
];
