import { useEffect, useMemo, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type Stat='power'|'speed'|'defence'|'skill'|'energy';
type Card={id:string;name:string;title:string;rarity:string;power:number;speed:number;defence:number;skill:number;energy:number;symbol:string;color:string;quote:string};
const CARDS:Card[]=[
{id:'c1',name:'VOLT RANGER',title:'Storm Vanguard',rarity:'LEGEND',power:94,speed:88,defence:78,skill:91,energy:96,symbol:'ϟ',color:'cyan',quote:'Strike before the thunder.'},
{id:'c2',name:'IRON TITAN',title:'The Unbreakable',rarity:'EPIC',power:98,speed:54,defence:99,skill:72,energy:80,symbol:'⬟',color:'red',quote:'Stand your ground.'},
{id:'c3',name:'PHANTOM X',title:'Shadow Runner',rarity:'LEGEND',power:78,speed:99,defence:65,skill:95,energy:88,symbol:'影',color:'violet',quote:'You never saw me coming.'},
{id:'c4',name:'NOVA STRIKE',title:'Cosmic Brawler',rarity:'EPIC',power:91,speed:82,defence:83,skill:87,energy:92,symbol:'✦',color:'gold',quote:'Born beyond the stars.'},
{id:'c5',name:'FROST BITE',title:'Glacier Guardian',rarity:'RARE',power:82,speed:76,defence:94,skill:79,energy:85,symbol:'❄',color:'ice',quote:'Cold hands. Clear focus.'},
{id:'c6',name:'WILD FANG',title:'Savage Instinct',rarity:'RARE',power:89,speed:93,defence:70,skill:77,energy:81,symbol:'牙',color:'green',quote:'Trust your instincts.'},
{id:'c7',name:'SOLARIS',title:'Dawn Champion',rarity:'EPIC',power:86,speed:84,defence:86,skill:90,energy:98,symbol:'☼',color:'orange',quote:'The light always returns.'},
{id:'c8',name:'ZERO GRAV',title:'Gravity Breaker',rarity:'RARE',power:84,speed:90,defence:80,skill:84,energy:89,symbol:'◎',color:'blue',quote:'Defy every limit.'},
{id:'c9',name:'RIFT COLOSSUS',title:'Breaker of Realms',rarity:'LEGEND',power:99,speed:61,defence:96,skill:83,energy:91,symbol:'⟁',color:'red',quote:'Worlds bend. I do not.'},
{id:'c10',name:'NEON VIXEN',title:'Cyber Arena Ace',rarity:'EPIC',power:76,speed:97,defence:72,skill:94,energy:86,symbol:'⌁',color:'violet',quote:'Fast is a language.'},
{id:'c11',name:'EMBER WYRM',title:'Ashen Sky Beast',rarity:'LEGEND',power:96,speed:79,defence:88,skill:85,energy:97,symbol:'♨',color:'orange',quote:'From the last flame, I rise.'},
{id:'c12',name:'MOSSBACK',title:'Ancient Grove Keeper',rarity:'RARE',power:79,speed:52,defence:98,skill:81,energy:84,symbol:'❋',color:'green',quote:'Patience outlasts the storm.'},
{id:'c13',name:'CRIMSON JACKAL',title:'Desert Duelist',rarity:'EPIC',power:87,speed:92,defence:75,skill:96,energy:82,symbol:'◇',color:'orange',quote:'One move is all I need.'},
{id:'c14',name:'DEEP CURRENT',title:'Abyssal Guardian',rarity:'RARE',power:85,speed:78,defence:91,skill:86,energy:90,symbol:'≋',color:'blue',quote:'The deep keeps its secrets.'},
{id:'c15',name:'CHROME WOLF',title:'Steelpack Alpha',rarity:'EPIC',power:92,speed:90,defence:87,skill:80,energy:83,symbol:'⛭',color:'ice',quote:'Hunt as one. Strike as one.'},
{id:'c16',name:'MINDSPARK',title:'Psionic Tactician',rarity:'LEGEND',power:70,speed:88,defence:79,skill:99,energy:95,symbol:'✧',color:'violet',quote:'The battle begins in the mind.'},
{id:'c17',name:'BOULDER KING',title:'Mountain Ring Champion',rarity:'RARE',power:97,speed:48,defence:96,skill:74,energy:77,symbol:'◈',color:'gold',quote:'The ring is my mountain.'},
{id:'c18',name:'SKY PIRATE',title:'Cloudline Raider',rarity:'RARE',power:81,speed:96,defence:73,skill:89,energy:87,symbol:'⌑',color:'cyan',quote:'No sky is out of reach.'},
{id:'c19',name:'VENOM ORACLE',title:'Toxic Seer',rarity:'EPIC',power:83,speed:85,defence:80,skill:93,energy:94,symbol:'☠',color:'green',quote:'Every weakness has a name.'},
{id:'c20',name:'LUNAR KNIGHT',title:'Sentinel of Night',rarity:'LEGEND',power:90,speed:86,defence:93,skill:92,energy:89,symbol:'☾',color:'ice',quote:'I guard the quiet hours.'},
{id:'c21',name:'BOLT BREAKER',title:'Arena Heavyweight',rarity:'EPIC',power:95,speed:75,defence:90,skill:82,energy:85,symbol:'ϟ',color:'gold',quote:'Feel every thunderous step.'},
{id:'c22',name:'PIXEL WRAITH',title:'Glitch Dimension Rogue',rarity:'RARE',power:74,speed:98,defence:68,skill:91,energy:92,symbol:'▦',color:'blue',quote:'Reality has a few bugs.'},
{id:'c23',name:'TIDAL EMPRESS',title:'Queen of the Blue Rift',rarity:'LEGEND',power:88,speed:87,defence:90,skill:94,energy:99,symbol:'♜',color:'cyan',quote:'The tide answers to me.'},
{id:'c24',name:'DREADNOUGHT 09',title:'Last City Mech',rarity:'EPIC',power:99,speed:58,defence:97,skill:78,energy:88,symbol:'▣',color:'red',quote:'Protocol: never fall.'},
{id:'c25',name:'ASHEN PHOENIX',title:'Reborn Flame Sovereign',rarity:'LEGEND',power:70,speed:65,defence:60,skill:68,energy:66,symbol:'♨',color:'orange',quote:'A second life burns brighter.'},
{id:'c26',name:'THUNDER MAUL',title:'Stormforge Bruiser',rarity:'RARE',power:87,speed:88,defence:73,skill:87,energy:95,symbol:'ϟ',color:'gold',quote:'Let the sky hear the impact.'},
{id:'c27',name:'JADE SENTINEL',title:'Emerald Gatekeeper',rarity:'RARE',power:74,speed:76,defence:86,skill:74,energy:90,symbol:'❋',color:'green',quote:'Nothing crosses the ancient line.'},
{id:'c28',name:'VOID STALKER',title:'Hunter Beyond Space',rarity:'EPIC',power:91,speed:99,defence:99,skill:93,energy:85,symbol:'◉',color:'violet',quote:'The dark has a heartbeat.'},
{id:'c29',name:'GLACIER FANG',title:'Frostbound Predator',rarity:'RARE',power:78,speed:87,defence:72,skill:80,energy:80,symbol:'❄',color:'ice',quote:'Winter moves without warning.'},
{id:'c30',name:'SUNFORGE',title:'Solar Core Guardian',rarity:'RARE',power:95,speed:75,defence:85,skill:99,energy:75,symbol:'☼',color:'orange',quote:'I carry the first sunrise.'},
{id:'c31',name:'RUNE BREAKER',title:'Spellbound Pit Fighter',rarity:'EPIC',power:82,speed:98,defence:98,skill:86,energy:70,symbol:'ᚱ',color:'gold',quote:'Every lock has a weakness.'},
{id:'c32',name:'TURBO MANTIS',title:'Mech Insect Ace',rarity:'RARE',power:99,speed:86,defence:71,skill:73,energy:99,symbol:'⌁',color:'green',quote:'Precision beats brute force.'},
{id:'c33',name:'ABYSS WALKER',title:'Trenchborn Titan',rarity:'RARE',power:86,speed:74,defence:84,skill:92,energy:94,symbol:'≋',color:'blue',quote:'The ocean remembers everything.'},
{id:'c34',name:'STARLING',title:'Cometwing Scout',rarity:'EPIC',power:73,speed:97,defence:97,skill:79,energy:89,symbol:'✦',color:'cyan',quote:'Catch me between the stars.'},
{id:'c35',name:'ONYX REAPER',title:'Nightfall Collector',rarity:'RARE',power:90,speed:85,defence:70,skill:98,energy:84,symbol:'†',color:'violet',quote:'All shadows meet their end.'},
{id:'c36',name:'BRASS BASTION',title:'Clockwork Defender',rarity:'RARE',power:77,speed:73,defence:83,skill:85,energy:79,symbol:'⚙',color:'gold',quote:'Built to outlast the ages.'},
{id:'c37',name:'WILDFIRE RAM',title:'Cinderhorn Charger',rarity:'LEGEND',power:94,speed:96,defence:96,skill:72,energy:74,symbol:'♨',color:'red',quote:'Make way for the stampede.'},
{id:'c38',name:'MIRAGE FOX',title:'Dune Illusionist',rarity:'RARE',power:81,speed:84,defence:69,skill:91,energy:69,symbol:'◇',color:'orange',quote:'You chased the wrong reflection.'},
{id:'c39',name:'CORAL WARDEN',title:'Reefheart Protector',rarity:'RARE',power:98,speed:72,defence:82,skill:78,energy:98,symbol:'♜',color:'cyan',quote:'The reef stands together.'},
{id:'c40',name:'GRAVITY JACK',title:'Orbit Brawler',rarity:'EPIC',power:85,speed:95,defence:95,skill:97,energy:93,symbol:'◎',color:'blue',quote:'I decide what falls.'},
{id:'c41',name:'BONE CROWN',title:'Crypt King',rarity:'RARE',power:72,speed:83,defence:68,skill:84,energy:88,symbol:'♛',color:'ice',quote:'The forgotten still fight.'},
{id:'c42',name:'ECHO KNIGHT',title:'Resonance Guardian',rarity:'RARE',power:89,speed:71,defence:81,skill:71,energy:83,symbol:'♫',color:'violet',quote:'Every strike returns.'},
{id:'c43',name:'RAZOR COMET',title:'Meteor Duelist',rarity:'EPIC',power:76,speed:94,defence:94,skill:90,energy:78,symbol:'✧',color:'gold',quote:'Blink and miss the impact.'},
{id:'c44',name:'IRONBARK',title:'Living Fortress',rarity:'RARE',power:93,speed:82,defence:67,skill:77,energy:73,symbol:'♧',color:'green',quote:'Roots hold stronger than steel.'},
{id:'c45',name:'SCARLET TEMPEST',title:'Red Gale Champion',rarity:'RARE',power:80,speed:70,defence:80,skill:96,energy:68,symbol:'➤',color:'red',quote:'A storm wears my colors.'},
{id:'c46',name:'FROST CIRCUIT',title:'Cryo-Tech Engineer',rarity:'EPIC',power:97,speed:93,defence:93,skill:83,energy:97,symbol:'❅',color:'ice',quote:'Cold logic. Perfect execution.'},
{id:'c47',name:'MOLTEN GIANT',title:'Lavaheart Colossus',rarity:'RARE',power:84,speed:81,defence:66,skill:70,energy:92,symbol:'▲',color:'orange',quote:'The mountain has awakened.'},
{id:'c48',name:'NIGHTJAR',title:'Moonlit Trickster',rarity:'RARE',power:71,speed:69,defence:79,skill:89,energy:87,symbol:'☾',color:'violet',quote:'Silence is my camouflage.'},
{id:'c49',name:'QUANTUM KID',title:'Probability Shifter',rarity:'LEGEND',power:88,speed:92,defence:92,skill:76,energy:82,symbol:'∞',color:'cyan',quote:'Every outcome is mine.'},
{id:'c50',name:'DUNE TITAN',title:'Sandswept Juggernaut',rarity:'RARE',power:75,speed:80,defence:65,skill:95,energy:77,symbol:'⬟',color:'gold',quote:'The desert does not yield.'},
{id:'c51',name:'SIREN ZERO',title:'Deepwave Enchantress',rarity:'RARE',power:92,speed:68,defence:78,skill:82,energy:72,symbol:'≋',color:'blue',quote:'Hear the tide calling.'},
{id:'c52',name:'CIRCUIT SAINT',title:'Neon Grid Guardian',rarity:'EPIC',power:79,speed:91,defence:91,skill:69,energy:67,symbol:'⌘',color:'cyan',quote:'The city runs through me.'},
{id:'c53',name:'THORN QUEEN',title:'Briarfield Monarch',rarity:'RARE',power:96,speed:79,defence:64,skill:88,energy:96,symbol:'❀',color:'green',quote:'Beauty has its defenses.'},
{id:'c54',name:'SKYFORGED',title:'Cloud Anvil Warrior',rarity:'RARE',power:83,speed:67,defence:77,skill:75,energy:91,symbol:'⚒',color:'ice',quote:'I hammer storms into shape.'},
{id:'c55',name:'RUST ROCKET',title:'Scrapyard Speedster',rarity:'EPIC',power:70,speed:90,defence:90,skill:94,energy:86,symbol:'➤',color:'red',quote:'Fast, loud and hard to stop.'},
{id:'c56',name:'WRAITH BLOOM',title:'Spectral Garden Keeper',rarity:'RARE',power:87,speed:78,defence:63,skill:81,energy:81,symbol:'✿',color:'violet',quote:'Even ghosts can grow.'},
{id:'c57',name:'TITAN TUSK',title:'Ironhide Arena Beast',rarity:'RARE',power:74,speed:66,defence:76,skill:68,energy:76,symbol:'牙',color:'gold',quote:'One charge. No retreat.'},
{id:'c58',name:'LUMEN ARCHER',title:'Prism Shot Specialist',rarity:'EPIC',power:91,speed:89,defence:89,skill:87,energy:71,symbol:'➶',color:'cyan',quote:'Light always finds a path.'},
{id:'c59',name:'DARK MATTER',title:'Singularity Entity',rarity:'RARE',power:78,speed:77,defence:62,skill:74,energy:66,symbol:'●',color:'violet',quote:'I am the space between.'},
{id:'c60',name:'CINDER CROW',title:'Ashwing Scout',rarity:'RARE',power:95,speed:65,defence:75,skill:93,energy:95,symbol:'♠',color:'red',quote:'I leave no trace but sparks.'},
{id:'c61',name:'POLAR PULSE',title:'Aurora Striker',rarity:'LEGEND',power:82,speed:88,defence:88,skill:80,energy:90,symbol:'❄',color:'ice',quote:'Feel the northern charge.'},
{id:'c62',name:'MOSS MONARCH',title:'Verdant Colossus',rarity:'RARE',power:99,speed:76,defence:61,skill:99,energy:85,symbol:'♧',color:'green',quote:'The forest has a crown.'},
{id:'c63',name:'GEAR GOBLIN',title:'Scrap Lab Inventor',rarity:'RARE',power:86,speed:99,defence:74,skill:86,energy:80,symbol:'⚙',color:'gold',quote:'Give me parts and a minute.'},
{id:'c64',name:'RIFT DANCER',title:'Dimension Acrobat',rarity:'EPIC',power:73,speed:87,defence:87,skill:73,energy:75,symbol:'⌁',color:'violet',quote:'I step between your moves.'},
{id:'c65',name:'BLADE ORCHID',title:'Petal Edge Duelist',rarity:'RARE',power:90,speed:75,defence:60,skill:92,energy:70,symbol:'✿',color:'red',quote:'Grace is sharper than steel.'},
{id:'c66',name:'CLOUD BREAKER',title:'Highwind Champion',rarity:'RARE',power:77,speed:98,defence:73,skill:79,energy:99,symbol:'☁',color:'cyan',quote:'No ceiling can hold me.'},
{id:'c67',name:'EMBER MOTH',title:'Flameveil Wanderer',rarity:'EPIC',power:94,speed:86,defence:86,skill:98,energy:94,symbol:'✹',color:'orange',quote:'Small wings. Endless fire.'},
{id:'c68',name:'TIDAL RAM',title:'Wavecrest Charger',rarity:'RARE',power:81,speed:74,defence:99,skill:85,energy:89,symbol:'≋',color:'blue',quote:'The current hits like a wall.'},
{id:'c69',name:'OBSIDIAN OWL',title:'Midnight Strategist',rarity:'RARE',power:98,speed:97,defence:72,skill:72,energy:84,symbol:'◉',color:'ice',quote:'I already know your next move.'},
{id:'c70',name:'MECHA LOTUS',title:'Cybernetic Monk',rarity:'EPIC',power:85,speed:85,defence:85,skill:91,energy:79,symbol:'✥',color:'green',quote:'Balance is built, not found.'},
{id:'c71',name:'STAR EATER',title:'Cosmic Devourer',rarity:'RARE',power:72,speed:73,defence:98,skill:78,energy:74,symbol:'✦',color:'violet',quote:'Even suns have limits.'},
{id:'c72',name:'BULWARK BEAR',title:'Stoneclaw Defender',rarity:'RARE',power:89,speed:96,defence:71,skill:97,energy:69,symbol:'⬟',color:'gold',quote:'Try moving the mountain.'},
{id:'c73',name:'VAPOR VIPER',title:'Mistcoil Assassin',rarity:'LEGEND',power:76,speed:84,defence:84,skill:84,energy:98,symbol:'ϟ',color:'cyan',quote:'I strike before I form.'},
{id:'c74',name:'SOLAR HOUND',title:'Daybreak Tracker',rarity:'RARE',power:93,speed:72,defence:97,skill:71,energy:93,symbol:'☼',color:'orange',quote:'Dawn is my hunting ground.'},
{id:'c75',name:'FABLE GIANT',title:'Storybook Colossus',rarity:'RARE',power:80,speed:95,defence:70,skill:90,energy:88,symbol:'♜',color:'green',quote:'Legends are made to stand tall.'},
{id:'c76',name:'NEON NOMAD',title:'Outland Drifter',rarity:'EPIC',power:97,speed:83,defence:83,skill:77,energy:83,symbol:'⌑',color:'blue',quote:'The road is my arena.'},
{id:'c77',name:'CRYPT SPARK',title:'Graveyard Alchemist',rarity:'RARE',power:84,speed:71,defence:96,skill:96,energy:78,symbol:'☠',color:'violet',quote:'Death is just another formula.'},
{id:'c78',name:'WINDWARD',title:'Tempest Sailor',rarity:'RARE',power:71,speed:94,defence:69,skill:83,energy:73,symbol:'➤',color:'cyan',quote:'The horizon is never final.'},
{id:'c79',name:'MAGMA MANTLE',title:'Volcanic Guardian',rarity:'EPIC',power:88,speed:82,defence:82,skill:70,energy:68,symbol:'▲',color:'red',quote:'The core never cools.'},
{id:'c80',name:'PRISM PANTHER',title:'Spectrum Stalker',rarity:'RARE',power:75,speed:70,defence:95,skill:89,energy:97,symbol:'◇',color:'ice',quote:'You cannot catch a rainbow.'},
{id:'c81',name:'CLOCKWORK DUKE',title:'Royal Gearmaster',rarity:'RARE',power:92,speed:93,defence:68,skill:76,energy:92,symbol:'⚙',color:'gold',quote:'Every second is accounted for.'},
{id:'c82',name:'FENRIR FROST',title:'Winterfang Alpha',rarity:'EPIC',power:79,speed:81,defence:81,skill:95,energy:87,symbol:'牙',color:'ice',quote:'The pack follows the blizzard.'},
{id:'c83',name:'ECLIPSE SAGE',title:'Twilight Scholar',rarity:'RARE',power:96,speed:69,defence:94,skill:82,energy:82,symbol:'☾',color:'violet',quote:'Light and dark are tools.'},
{id:'c84',name:'RUBBLE REX',title:'Arena Ruin Brute',rarity:'RARE',power:83,speed:92,defence:67,skill:69,energy:77,symbol:'◈',color:'red',quote:'I make my own entrance.'},
{id:'c85',name:'AQUA NOVA',title:'Deepstar Voyager',rarity:'LEGEND',power:70,speed:80,defence:80,skill:88,energy:72,symbol:'✦',color:'blue',quote:'The sea opens to the stars.'},
{id:'c86',name:'BAMBOO BLADE',title:'Grovepath Master',rarity:'RARE',power:87,speed:68,defence:93,skill:75,energy:67,symbol:'❋',color:'green',quote:'Bend first. Strike last.'},
{id:'c87',name:'STATIC SPIRIT',title:'Livewire Phantom',rarity:'RARE',power:74,speed:91,defence:66,skill:94,energy:96,symbol:'ϟ',color:'cyan',quote:'Touch the wire if you dare.'},
{id:'c88',name:'DREAD MARE',title:'Night Ride Champion',rarity:'EPIC',power:91,speed:79,defence:79,skill:81,energy:91,symbol:'♞',color:'violet',quote:'Fear rides beside me.'},
{id:'c89',name:'COPPER COMET',title:'Foundry Sprinter',rarity:'RARE',power:78,speed:67,defence:92,skill:68,energy:86,symbol:'➤',color:'orange',quote:'Speed is forged in fire.'},
{id:'c90',name:'FROST MONK',title:'Silent Peak Master',rarity:'RARE',power:95,speed:90,defence:65,skill:87,energy:81,symbol:'❅',color:'ice',quote:'Stillness is strength.'},
{id:'c91',name:'GILDED GOLEM',title:'Treasure Vault Guardian',rarity:'EPIC',power:82,speed:78,defence:78,skill:74,energy:76,symbol:'⬟',color:'gold',quote:'Worth is measured in resolve.'},
{id:'c92',name:'BLOOM BEAST',title:'Wildgarden Guardian',rarity:'RARE',power:99,speed:66,defence:91,skill:93,energy:71,symbol:'❀',color:'green',quote:'Life fights back.'},
{id:'c93',name:'PHASE PIRATE',title:'Riftsea Raider',rarity:'RARE',power:86,speed:89,defence:64,skill:80,energy:66,symbol:'⌑',color:'blue',quote:'Your treasure crossed dimensions.'},
{id:'c94',name:'NOVA DRUMMER',title:'Pulsewave Performer',rarity:'EPIC',power:73,speed:77,defence:77,skill:99,energy:95,symbol:'♫',color:'cyan',quote:'I set the battle rhythm.'},
{id:'c95',name:'ASHEN WITCH',title:'Cinder Spell Weaver',rarity:'RARE',power:90,speed:65,defence:90,skill:86,energy:90,symbol:'ᚱ',color:'red',quote:'A little chaos goes far.'},
{id:'c96',name:'ORBITAL ACE',title:'Zero-G Champion',rarity:'RARE',power:77,speed:88,defence:63,skill:73,energy:85,symbol:'◎',color:'gold',quote:'The stars are my track.'},
{id:'c97',name:'SILK SPECTER',title:'Velvet Shadow Artist',rarity:'LEGEND',power:94,speed:76,defence:76,skill:92,energy:80,symbol:'影',color:'violet',quote:'You saw only the costume.'},
{id:'c98',name:'GRANITE GOAT',title:'Cliffside Champion',rarity:'RARE',power:81,speed:99,defence:89,skill:79,energy:75,symbol:'♜',color:'green',quote:'I never lose my footing.'},
{id:'c99',name:'BLUE FLARE',title:'Oceanfire Duelist',rarity:'RARE',power:98,speed:87,defence:62,skill:98,energy:70,symbol:'♨',color:'blue',quote:'Water cannot drown my spark.'},
{id:'c100',name:'IRON KESTREL',title:'Sky Patrol Mech',rarity:'EPIC',power:85,speed:75,defence:75,skill:85,energy:99,symbol:'✧',color:'ice',quote:'Target acquired. Sky secured.'}
];
const STATS:{key:Stat;label:string;icon:string;hint:string}[]=[
{key:'power',label:'POWER',icon:'✹',hint:'Raw strength'},
{key:'speed',label:'SPEED',icon:'➤',hint:'Quickness & agility'},
{key:'defence',label:'DEFENCE',icon:'⬡',hint:'Durability'},
{key:'skill',label:'SKILL',icon:'✧',hint:'Technique'},
{key:'energy',label:'ENERGY',icon:'ϟ',hint:'Special ability'}
];
const CARD_ARTWORKS:string[]=[
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c6/Quaternius_-_3D_Card_Kit_-_Fantasy_-_1_Fireball.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_1_Fireball.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Quaternius_-_3D_Card_Kit_-_Fantasy_-_2_TrenchcoatMushrooms.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_2_TrenchcoatMushrooms.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Quaternius_-_3D_Card_Kit_-_Fantasy_-_3_Monk.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_3_Monk.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Quaternius_-_3D_Card_Kit_-_Fantasy_-_4_Market.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_4_Market.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Quaternius_-_3D_Card_Kit_-_Fantasy_-_5_Steal.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_5_Steal.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Quaternius_-_3D_Card_Kit_-_Fantasy_-_6_King.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_6_King.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Quaternius_-_3D_Card_Kit_-_Fantasy_-_7_Stink_Trap.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_7_Stink_Trap.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Quaternius_-_3D_Card_Kit_-_Fantasy_-_8_Lightning_Wizard.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_8_Lightning_Wizard.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Quaternius_-_3D_Card_Kit_-_Fantasy_-_9_Hypnosis.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_9_Hypnosis.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/37/Quaternius_-_3D_Card_Kit_-_Fantasy_-_10_Beehive.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_10_Beehive.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Quaternius_-_3D_Card_Kit_-_Fantasy_-_11_Polinization.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_11_Polinization.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Quaternius_-_3D_Card_Kit_-_Fantasy_-_12_Mimic.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_12_Mimic.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Quaternius_-_3D_Card_Kit_-_Fantasy_-_13_Sea_Monster.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_13_Sea_Monster.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Quaternius_-_3D_Card_Kit_-_Fantasy_-_14_Coin.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_14_Coin.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Quaternius_-_3D_Card_Kit_-_Fantasy_-_15_Cult.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_15_Cult.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Quaternius_-_3D_Card_Kit_-_Fantasy_-_16_Belltowers.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_16_Belltowers.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Quaternius_-_3D_Card_Kit_-_Fantasy_-_17_Rebirth.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_17_Rebirth.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Quaternius_-_3D_Card_Kit_-_Fantasy_-_18_Water_Dragon.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_18_Water_Dragon.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Quaternius_-_3D_Card_Kit_-_Fantasy_-_19_Ocean_Treasure.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_19_Ocean_Treasure.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Quaternius_-_3D_Card_Kit_-_Fantasy_-_20_Element_Fire.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_20_Element_Fire.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Quaternius_-_3D_Card_Kit_-_Fantasy_-_21_Element_Lightning.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_21_Element_Lightning.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Quaternius_-_3D_Card_Kit_-_Fantasy_-_22_Element_Air.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_22_Element_Air.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Quaternius_-_3D_Card_Kit_-_Fantasy_-_23_Element_Water.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_23_Element_Water.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Quaternius_-_3D_Card_Kit_-_Fantasy_-_24_Element_Dark.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_24_Element_Dark.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Quaternius_-_3D_Card_Kit_-_Fantasy_-_25_Element_Earth.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_25_Element_Earth.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Quaternius_-_3D_Card_Kit_-_Fantasy_-_26_BloodRing.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_26_BloodRing.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Quaternius_-_3D_Card_Kit_-_Fantasy_-_27_Book.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_27_Book.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Quaternius_-_3D_Card_Kit_-_Fantasy_-_28_Roll_Dice.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_28_Roll_Dice.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Quaternius_-_3D_Card_Kit_-_Fantasy_-_29_Block.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_29_Block.png",
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Quaternius_-_3D_Card_Kit_-_Fantasy_-_30_Wizard.png/250px-Quaternius_-_3D_Card_Kit_-_Fantasy_-_30_Wizard.png"
];
const shuffle=<T,>(a:T[])=>[...a].sort(()=>Math.random()-.5);
const hand=()=>shuffle(CARDS).slice(0,5);
const socketClient=()=>io(window.location.origin,{transports:['websocket','polling']});
function CardView({card,onClick,selected=false,small=false}:{card:Card;onClick?:()=>void;selected?:boolean;small?:boolean}){
return <button type="button" onClick={onClick} className={`card ${card.color} ${selected?'chosen':''} ${small?'small':''}`}>
 <div className="card-meta"><span>{card.rarity} CLASS</span><span>#{card.id.slice(1).padStart(3,'0')}</span></div>
 <div className="card-art"><img className="card-art-image" src={CARD_ARTWORKS[(Number(card.id.slice(1))-1)%CARD_ARTWORKS.length]} alt={`${card.name} 3D fantasy artwork`} loading="lazy" decoding="async" onError={(event)=>{event.currentTarget.style.display='none';event.currentTarget.nextElementSibling?.classList.add('visible')}}/><b className="art-fallback">{card.symbol}</b><span className="spark">✦</span></div>
 <div className="card-name">{card.name}</div><div className="card-sub">{card.title}</div>
 <div className="card-stats">{STATS.map(s=><div key={s.key}><span>{s.icon} {s.label}</span><b>{card[s.key]}</b><i><em style={{width:`${card[s.key]}%`}}/></i></div>)}</div>
 {onClick&&<div className="card-pick">SELECT FIGHTER ↗</div>}
</button>}
function CardBack({small=false}:{small?:boolean}){return <div className={`card-back ${small?'small':''}`}><div className="back-frame"><span>R</span><b>HIDDEN<br/>FIGHTER</b><i>✦</i></div><small>REVEAL AFTER STAT LOCK</small></div>}
type RoundResult={you:Card;them:Card;winner:string;stat:Stat;yourValue:number;theirValue:number};
export default function App(){
 const [screen,setScreen]=useState<'home'|'battle'|'room'|'collection'>('home');
 const [deck,setDeck]=useState<Card[]>(hand);
 const [selected,setSelected]=useState<Card|null>(null);
 const [enemy,setEnemy]=useState<Card|null>(null);
 const [stat,setStat]=useState<Stat|null>(null);
 const [round,setRound]=useState(1);
 const [wins,setWins]=useState(0);
 const [losses,setLosses]=useState(0);
 const [result,setResult]=useState<RoundResult|null>(null);
 const [roomCode,setRoomCode]=useState('');
 const [joinCode,setJoinCode]=useState('');
 const [playerName,setPlayerName]=useState(()=>localStorage.getItem('rca-name')||'PLAYER ONE');
 const [socket,setSocket]=useState<Socket|null>(null);
 const [online,setOnline]=useState(false);
 const [roomStatus,setRoomStatus]=useState('Create a room or join a friend.');
 const [roomOpponent,setRoomOpponent]=useState('');
 const [phase,setPhase]=useState<'waiting'|'card'|'stat'|'result'>('waiting');
 const [turn,setTurn]=useState('');
 const [myId,setMyId]=useState('');
 const [ownCardLocked,setOwnCardLocked]=useState(false);
 const [roomResult,setRoomResult]=useState<{cards:Record<string,Card>;winner:string;stat:Stat;values:Record<string,number>;names:Record<string,string>}|null>(null);
 const [copied,setCopied]=useState(false);
 const [busy,setBusy]=useState(false);
 useEffect(()=>{
 const s=socketClient();setSocket(s);
 s.on('connect',()=>{setOnline(true);setMyId(s.id||'')});s.on('disconnect',()=>setOnline(false));
 s.on('room:created',(d:{code:string})=>{setRoomCode(d.code);setRoomStatus('Room created. Waiting for player 2…');});
 s.on('room:joined',(d:{code:string;opponent:string})=>{setRoomCode(d.code);setRoomOpponent(d.opponent);setRoomStatus(`${d.opponent} joined the arena.`);});
 s.on('room:player-joined',(d:{opponent:string})=>{setRoomOpponent(d.opponent);setRoomStatus(`${d.opponent} joined the arena.`);});
 s.on('room:error',(d:{message:string})=>{setRoomStatus(d.message);setBusy(false)});
 s.on('battle:state',(d:{round:number;phase:'card'|'stat'|'result';turnPlayerId:string;turnName:string;ownCardLocked:boolean;selectedCount:number})=>{
 setRound(d.round);setPhase(d.phase);setTurn(d.turnPlayerId);setOwnCardLocked(d.ownCardLocked);setBusy(false);
 setRoomStatus(d.phase==='card'?(d.turnPlayerId===s.id?'Your turn: choose a card from your hand.':`Waiting for ${d.turnName} to choose a card…`):d.phase==='stat'?(d.turnPlayerId===s.id?'Both fighters are locked. Choose the stat to compare.':`Waiting for ${d.turnName} to choose a stat…`):'Round complete.');
 });
 s.on('battle:result',(d:{round:number;winner:string;stat:Stat;cards:Record<string,Card>;values:Record<string,number>;names:Record<string,string>})=>{
 setRoomResult(d);setPhase('result');setBusy(false);setRoomStatus(`Round ${d.round} revealed · ${d.stat.toUpperCase()}`);
 });
 s.on('room:next',(d:{round:number})=>{setRound(d.round);setPhase('card');setSelected(null);setEnemy(null);setStat(null);setRoomResult(null);setOwnCardLocked(false);setDeck(hand());setBusy(false);});
 return()=>{s.disconnect()};
 },[]);
 const startBot=()=>{setDeck(hand());setSelected(null);setEnemy(null);setStat(null);setResult(null);setRound(1);setWins(0);setLosses(0);setScreen('battle')};
 const pickBot=(c:Card)=>{if(selected)return;setSelected(c);setEnemy(shuffle(CARDS.filter(x=>x.id!==c.id))[0]);};
 const resolveBot=(s:Stat)=>{if(!selected||!enemy||result)return;setStat(s);const won=selected[s]>enemy[s];const tie=selected[s]===enemy[s];if(won)setWins(x=>x+1);else if(!tie)setLosses(x=>x+1);setResult({you:selected,them:enemy,winner:won?'YOU WIN':tie?'DRAW':'CPU WINS',stat:s,yourValue:selected[s],theirValue:enemy[s]})};
 const nextBot=()=>{setDeck(hand());setSelected(null);setEnemy(null);setStat(null);setResult(null);setRound(x=>x+1)};
 const createRoom=()=>{if(!socket)return;setRoomResult(null);setPhase('waiting');setRoomOpponent('');setScreen('room');socket.emit('room:create',{name:playerName})};
 const joinRoom=()=>{if(!socket||joinCode.trim().length!==5)return;setRoomResult(null);setPhase('waiting');setScreen('room');socket.emit('room:join',{code:joinCode.trim().toUpperCase(),name:playerName})};
 const pickOnline=(c:Card)=>{if(!socket||phase!=='card'||turn!==socket.id||ownCardLocked||busy)return;setSelected(c);setOwnCardLocked(true);setBusy(true);socket.emit('battle:card',{code:roomCode,card:c});};
 const chooseOnlineStat=(s:Stat)=>{if(!socket||phase!=='stat'||turn!==socket.id||busy)return;setStat(s);setBusy(true);socket.emit('battle:stat',{code:roomCode,stat:s});};
 const nextOnline=()=>{socket?.emit('battle:next',{code:roomCode})};
 const copyCode=async()=>{await navigator.clipboard?.writeText(roomCode);setCopied(true);setTimeout(()=>setCopied(false),1400)};
 const onlineCards=roomResult&&socket?.id?{you:roomResult.cards[socket.id],them:Object.entries(roomResult.cards).find(([id])=>id!==socket.id)?.[1]}:null;
 const collection=useMemo(()=>CARDS,[ ]);
 return <div className="game">
 <header className="nav"><button className="logo" onClick={()=>setScreen('home')}><span className="logo-icon">R<span>✦</span></span><span>RETRO CARD <b>ARENA</b><small>COLLECT · CHOOSE · CONQUER</small></span></button><div className="nav-right"><span className="connection"><i className={online?'on':''}/>{online?'ARENA ONLINE':'CONNECTING'}</span><span className="player-badge">P1</span></div></header>
 <main>
 {screen==='home'&&<section className="landing"><div className="landing-copy"><div className="kicker"><i/> THE ULTIMATE CARD SHOWDOWN</div><h1>CHOOSE YOUR<br/><em>CHAMPION.</em></h1><p>Pick a fighter. Lock your stats. Outsmart your rival. Every round is a new showdown in the arena.</p><div className="actions"><button className="btn primary" onClick={startBot}>⚔ QUICK BATTLE <span>→</span></button><button className="btn ghost" onClick={()=>setScreen('room')}>＋ PRIVATE MATCH</button></div><div className="quick-rules"><span><b>01</b> PICK A CARD</span><span><b>02</b> CHOOSE A STAT</span><span><b>03</b> REVEAL & WIN</span></div></div><div className="landing-art"><div className="arena-halo"/><div className="hero-stack"><CardView card={CARDS[0]}/><CardView card={CARDS[2]}/></div><div className="arena-label">THE CHAMPIONSHIP ARENA <b>ROUND 01</b></div><div className="float-chip chip-a">5 STATS <b>ONE WINNER</b></div><div className="float-chip chip-b">HIDDEN PICKS <b>FAIR PLAY</b></div></div><div className="feature-row"><div><b>01</b><span><strong>BUILD YOUR HAND</strong><small>Five fighters. Your strategy.</small></span></div><div><b>02</b><span><strong>TAKE YOUR TURN</strong><small>One player picks at a time.</small></span></div><div><b>03</b><span><strong>REVEAL THE RIVAL</strong><small>Cards stay hidden until stat lock.</small></span></div></div></section>}
 {screen==='battle'&&<section className="play-screen"><div className="screen-heading"><div><div className="kicker">QUICK MATCH · CPU RIVAL</div><h2>THE <em>ARENA</em></h2></div><button className="back" onClick={()=>setScreen('home')}>← EXIT MATCH</button></div><div className="scorebar"><span>ROUND <b>{round.toString().padStart(2,'0')}</b></span><span>YOU <b>{wins}</b> — <b>{losses}</b> CPU</span></div><div className="duel"><div className="fighter"><label>YOUR FIGHTER</label>{result?<CardView card={result.you}/>:selected?<CardView card={selected}/>:<div className="empty-card"><b>?</b><span>YOUR CARD</span></div>}</div><div className="versus">VS<small>✦</small></div><div className="fighter"><label>CPU RIVAL</label>{result?<CardView card={result.them}/>:<CardBack/>}</div></div>
 {!selected&&<div className="phase-note">STEP 1 · SELECT ONE CARD FROM YOUR HAND</div>}
 {selected&&!result&&<div className="stat-stage"><div className="phase-note">STEP 2 · CHOOSE THE SECTION TO COMPARE</div><p>Your rival’s card is locked away. Pick the stat you want to challenge.</p><div className="stat-options">{STATS.map(s=><button key={s.key} onClick={()=>resolveBot(s.key)}><b>{s.icon}</b><span>{s.label}<small>{s.hint}</small></span><i>→</i></button>)}</div></div>}
 {result&&<div className="result-panel"><div className="result-title">{result.winner==='YOU WIN'?'🏆 YOU WIN THE ROUND':result.winner==='DRAW'?'⚖ IT’S A DRAW':'RIVAL WINS THIS ROUND'}</div><div className="comparison"><div><small>YOUR {result.stat.toUpperCase()}</small><b>{result.yourValue}</b></div><span>VS</span><div><small>CPU {result.stat.toUpperCase()}</small><b>{result.theirValue}</b></div></div><button className="btn primary" onClick={nextBot}>NEXT ROUND →</button></div>}
 {!selected&&<div className="hand-section"><div className="hand-heading">YOUR HAND <span>CHOOSE ONE FIGHTER</span></div><div className="hand">{deck.map(c=><CardView key={c.id} card={c} small onClick={()=>pickBot(c)}/>)}</div></div>}
 </section>}
 {screen==='room'&&<section className="play-screen"><div className="screen-heading"><div><div className="kicker">LIVE TWO-PLAYER MATCH</div><h2>PRIVATE <em>ARENA</em></h2></div><button className="back" onClick={()=>setScreen('home')}>← HOME</button></div>
 {!roomCode||!roomOpponent?<div className="room-panel"><div className="room-emblem">⚔</div><h3>CHALLENGE A <em>FRIEND.</em></h3><p>Create a private arena and share its code, or join a friend’s room. Each player gets a hidden hand.</p><label>YOUR PLAYER NAME</label><input value={playerName} maxLength={16} onChange={e=>{setPlayerName(e.target.value.toUpperCase());localStorage.setItem('rca-name',e.target.value.toUpperCase())}}/><div className="room-actions"><button className="btn primary" onClick={createRoom}>CREATE ARENA →</button><div className="join"><input placeholder="5-LETTER CODE" value={joinCode} maxLength={5} onChange={e=>setJoinCode(e.target.value.toUpperCase())}/><button className="btn ghost" disabled={joinCode.length!==5} onClick={joinRoom}>JOIN</button></div></div>{roomCode&&<div className="share-code"><span>SHARE THIS CODE</span><b>{roomCode}</b><button onClick={copyCode}>{copied?'COPIED ✓':'COPY'}</button></div>}<div className="room-status"><i className={online?'on':''}/>{roomStatus}</div></div>:<div className="online-game">
 <div className="online-top"><div><span>ROUND</span><b>{round.toString().padStart(2,'0')}</b></div><div><span>YOUR RIVAL</span><b>{roomOpponent}</b></div><div className="phase-pill">{phase==='card'?'CARD PICK':phase==='stat'?'STAT SELECT':phase==='result'?'REVEAL':'WAITING'}</div></div>
 {phase!=='result'?<><div className="turn-banner">{turn===myId?<><b>YOUR TURN</b> {phase==='card'?'Choose a card from your hand.':'Choose the stat category to challenge.'}</>:<><b>OPPONENT’S TURN</b> Waiting for your rival to make their selection…</>}</div>
 <div className="hidden-duel"><div><label>YOUR FIGHTER</label>{selected?<CardView card={selected}/>:<CardBack/>}</div><span>VS</span><div><label>OPPONENT</label><CardBack/></div></div>
 {phase==='card'&&<div className="hand-section"><div className="hand-heading">YOUR HAND <span>{turn===myId?'PICK ONE CARD':'WAIT FOR YOUR TURN'}</span></div><div className="hand">{deck.map(c=><CardView key={c.id} card={c} small selected={selected?.id===c.id} onClick={()=>pickOnline(c)}/>)}</div></div>}
 {phase==='stat'&&<div className="stat-stage"><div className="phase-note">{turn===myId?'BOTH CARDS ARE LOCKED · YOUR CHOICE':'STAT CATEGORY IS BEING SELECTED'}</div><p>{turn===myId?'Choose one section. The higher number wins the round.':'Your rival is choosing the stat. Both cards remain hidden until the choice is locked.'}</p>{turn===myId&&<div className="stat-options">{STATS.map(s=><button key={s.key} disabled={busy} onClick={()=>chooseOnlineStat(s.key)}><b>{s.icon}</b><span>{s.label}<small>{s.hint}</small></span><i>→</i></button>)}</div>}</div>}
 </>:<div className="result-panel"><div className="result-title">{roomResult?.winner===myId?'🏆 YOU WIN THE ROUND':roomResult?.winner==='tie'?'⚖ IT’S A DRAW':'RIVAL WINS THIS ROUND'}</div><div className="revealed-cards">{onlineCards?.you&&<CardView card={onlineCards.you}/>}<b>VS</b>{onlineCards?.them&&<CardView card={onlineCards.them}/>}</div><div className="comparison"><div><small>YOUR {roomResult?.stat.toUpperCase()}</small><b>{onlineCards?.you?.[roomResult!.stat]}</b></div><span>VS</span><div><small>RIVAL {roomResult?.stat.toUpperCase()}</small><b>{onlineCards?.them?.[roomResult!.stat]}</b></div></div><p className="wait-next">Both players must agree to start the next round.</p><button className="btn primary" onClick={nextOnline}>READY · NEXT ROUND →</button></div>}
 <div className="room-status"><i className={online?'on':''}/>{roomStatus}</div></div>}
 </section>}
 {screen==='collection'&&<section className="play-screen"><div className="screen-heading"><div><div className="kicker">YOUR ROSTER</div><h2>THE <em>COLLECTION</em></h2><p className="collection-count">100 ORIGINAL FIGHTERS · 5 STATS EACH · 3 RARITY TIERS</p></div></div><div className="collection">{collection.map(c=><CardView key={c.id} card={c}/>)}</div></section>}
 </main><footer><span>RETRO CARD ARENA © 2026</span><span>ORIGINAL CHAMPIONS · FAIR PLAY</span><button onClick={()=>setScreen('collection')}>CARD COLLECTION ↗</button></footer>
 </div>;
}