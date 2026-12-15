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
      },
      {
        name: 'Joining text',
        text: 'A `+` between two pieces of text sticks them together. `\'Hello, \' + event.player.username` makes "Hello, " followed by your name.',
        scratch: { block: 'join (apple) (banana)', category: 'operators' },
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
  },
  {
    n: 2,
    title: 'Your own recipe',
    goal: 'Add a crafting recipe that turns nine dirt into a diamond.',
    ideas: [
      {
        name: 'IDs: names for things',
        text: 'Every item has an ID, like `\'minecraft:dirt\'`. The part before the colon says who made it (Minecraft); the part after is its name. Press F3+H in the game to see IDs on items.',
        scratch: { block: 'switch costume to (costume2)', category: 'looks' },
      },
      {
        name: 'A letter that stands for something',
        text: 'In the pattern, `D` stands for dirt. The part after the pattern, the key, says what each letter means.',
        scratch: { block: 'set [my variable] to (0)', category: 'variables' },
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
        path: 'kubejs/server_scripts/lesson2_recipe.js',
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
  },
  {
    n: 3,
    title: 'Make an item',
    goal: 'Add a brand-new item to Minecraft: a ruby, with its own picture.',
    ideas: [
      {
        name: 'Making something new',
        text: '`event.create(\'ruby\')` makes a new item. Its full ID is `kubejs:ruby`. This happens while Minecraft starts, so it goes in `startup_scripts` and needs a restart.',
        scratch: { block: 'create clone of (myself)', category: 'control' },
      },
      {
        name: 'A picture for it',
        text: 'An item\'s picture is a 16 by 16 pixel image called a texture. KubeJS finds it by the item\'s name: `ruby` uses `textures/item/ruby.png`.',
        scratch: { block: 'switch costume to (costume1)', category: 'looks' },
      },
    ],
    explanation: [
      '`StartupEvents.registry(\'item\', ...)` happens when Minecraft makes its list of items. It runs once, when the game starts.',
      'The dot in `.displayName(\'Ruby\')` adds a detail to the new item: the name you see when you hover over it.',
      'Your download has two files: the script, and the ruby picture in `kubejs/assets/kubejs/textures/item/`.',
    ],
    files: [
      {
        path: 'kubejs/startup_scripts/lesson3_ruby.js',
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
  },
  {
    n: 4,
    title: 'Magic wand',
    goal: 'Turn a stick into a magic wand that makes you jump really high.',
    ideas: [
      {
        name: 'An event for one item',
        text: 'The first thing in `ItemEvents.rightClicked(...)` picks which item to listen for. This one only runs when you right-click while holding a stick.',
        scratch: { block: 'when this sprite clicked', category: 'events' },
      },
      {
        name: 'Numbers as inputs',
        text: 'Numbers tell the code how much. `200` is how long the effect lasts, in ticks. Minecraft has 20 ticks every second, so 200 ticks is 10 seconds.',
        scratch: { block: 'wait (1) seconds', category: 'control' },
      },
    ],
    explanation: [
      '`event.player.potionEffects.add(...)` gives the player an effect, like drinking a potion.',
      'It takes three inputs: which effect, how many ticks it lasts, and how strong it is. Strength starts at 0, so `2` means Jump Boost III.',
      'Code inside the curly brackets runs from top to bottom, one line after another, just like a stack of Scratch blocks.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson4_wand.js',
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
  },
  {
    n: 5,
    title: 'Item rain',
    goal: 'Make diamonds rain from the sky when you right-click with a feather.',
    ideas: [
      {
        name: 'Loop',
        text: 'A `for` loop runs the code inside it again and again. This one runs 10 times.',
        scratch: { block: 'repeat (10)', category: 'control' },
      },
      {
        name: 'Counting variable',
        text: '`let i = 0` makes a variable called `i` that starts at 0. `i++` adds 1 to it after each turn. `i < 10` means: keep going while `i` is less than 10.',
        scratch: { block: 'change [i] by (1)', category: 'variables' },
      },
    ],
    explanation: [
      'A variable is a box with a name that holds a value. `let spot = ...` makes a box called `spot`.',
      '`event.player.block` is the block where the player stands. `.offset(i - 5, 6, 0)` moves from there: `i - 5` blocks to the side, 6 blocks up.',
      'Because `i` is different each time round the loop, each diamond lands in a different spot: from 5 blocks one way to 4 blocks the other way.',
      '`spot.popItem(...)` drops an item at that spot, as if a block broke there.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson5_rain.js',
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
  },
  {
    n: 6,
    title: 'Mob drops',
    goal: 'Make zombies sometimes drop an emerald when they die.',
    ideas: [
      {
        name: 'If',
        text: '`if (...) { ... }` runs the code inside only when the test in the round brackets is true.',
        scratch: { block: 'if <> then', category: 'control' },
      },
      {
        name: 'Random numbers',
        text: '`Math.random()` gives a different number between 0 and 1 every time. It is less than 0.5 about half the time.',
        scratch: { block: 'pick random (1) to (10)', category: 'operators' },
      },
    ],
    explanation: [
      '`EntityEvents.drops(\'minecraft:zombie\', ...)` happens when a zombie dies and Minecraft works out what it drops.',
      '`roll < 0.5` is a test: is the number in `roll` less than 0.5? It is either true or false, like Scratch\'s pointy green blocks.',
      '`event.addDrop(...)` adds one more item to what the zombie drops. Its normal drops still happen too.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson6_drops.js',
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
  },
  {
    n: 7,
    title: 'Repaint Minecraft',
    goal: 'Paint a new look for a Minecraft item or block, and get one when you join.',
    ideas: [
      {
        name: 'List',
        text: 'A list holds many values in order, between square brackets `[ ]`, with commas between them. `repainted[i]` gets item number `i` from the list.',
        scratch: { block: 'item (1) of [list]', category: 'lists' },
      },
      {
        name: 'Length, and counting from 0',
        text: '`repainted.length` is how many items the list has. JavaScript lists start at 0, not 1 like Scratch lists, so the first item is `repainted[0]`.',
        scratch: { block: 'length of [list]', category: 'lists' },
      },
    ],
    explanation: [
      'Pick a Minecraft item or block in the painter and draw its new look. Each picture is 16 by 16 pixels, like the real ones.',
      'When you press Download, every picture you painted goes into the zip, at the path that replaces Minecraft\'s own picture.',
      'The script gives you one of each item in its list when you join, so you can see your work straight away.',
    ],
    files: [
      {
        path: 'kubejs/server_scripts/lesson7_repaint.js',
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
