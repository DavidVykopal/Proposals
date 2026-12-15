#!/usr/bin/env python3
"""Portfolio her na Google Play: tabulky do ROADMAPA_PRODUKTU_2027.md a portfolio.csv.
Zdroj: Play Console (export Davida 15. 12. 2026, posledních 30 dní) + NoxHub cashflow
(tržby vč. reklam a příspěvek po UA, USD): 2024, 2025 a 12 měsíců 12/2025 až 11/2026.
Spuštění: python3 portfolio.py  (zapíše portfolio_tabulky.md a portfolio.csv vedle sebe)."""
import csv, os
HERE = os.path.dirname(os.path.abspath(__file__))

# (tržby 2024, příspěvek 2024, tržby 2025, příspěvek 2025, tržby 12 m, příspěvek 12 m), USD
CF = {
 'Tanks Arena': (1169786,-39338,280550,118611,142253,64261), 'Hexapolis': (986951,264452,568535,307315,340077,214036),
 'AoT': (284894,79483,128968,83530,84190,59883), 'Robot Merge': (283798,68259,139471,24563,74278,19236),
 'Merge Truck': (226370,149238,150830,81277,91561,54698), 'Merge Master Tanks': (163063,51354,134153,44786,107072,40878),
 'Car Race': (95662,46806,147507,69812,189414,89710), 'Neon': (86298,45548,51423,23529,32877,15372),
 'Cute Pets': (60825,28726,46896,18946,29175,13939), 'AirPlane': (55726,21921,32670,11519,21594,9133),
 'Shadow Deck': (47210,30297,35504,21751,25842,16659), 'Assassin': (24304,16109,3444,2963,1856,1856),
 'Mage': (15476,15410,4489,3935,2016,2016), 'Fluffy': (14165,9432,12703,7798,3639,3639),
 'Muscle': (13083,5767,12504,5632,2161,2161), 'Age of Duck': (10884,831,1186,441,302,302),
 'Puppet Soccer': (9375,9375,3405,3405,2322,1696), 'Tank Games Warzone': (8521,3299,181,181,25,25),
 'Merge Tanks 2': (6375,3717,6242,3052,436,81), 'Airplane 2': (4441,3482,7028,3518,2508,2508),
 'Johnny Spider': (4256,3234,48,48,7,7), 'War Hex': (2666,2666,946,946,171,171),
 'Monster Defense': (2370,2185,42,42,19,19), 'Animals Zoo': (1984,1984,1237,1237,283,283),
 'Cyber Car': (1193,750,22,22,4,4), 'Puppet Champs': (1135,1135,1438,1438,1250,1250),
 'Pet Doctor': (1039,1039,131,131,31,31), 'Age of Robots': (946,-2484,64265,10250,8499,4137),
 'Stickman': (677,677,522,522,46,46), 'Banana': (268,268,17,17,4,4), 'Shark': (206,206,6,6,2,2),
 'Jewels': (201,201,147,147,70,70), 'Family Adventure': (201,-155,1,1,0,0), 'Tank Survivor': (134,-3253,2,2,1,1),
 'Zombie City': (76,76,56,56,7,7), 'Spaceship': (56,55,5,5,2,2), 'Little Sugar': (29,29,1,1,0,0),
 'Summoner': (26,26,0,0,0,0), 'Agent Hero': (20,20,5,5,0,0), 'Card Crushers': (18,18,24,24,4,4),
 'Wild West': (7,7,1,1,2,2), 'Hex Polis': (6,6,0,0,0,0), 'Burger': (2,2,0,0,0,0), 'Cookie': (1,1,0,0,0,0),
 'Mecha': (0,0,204483,22947,1261585,394112), 'Sector': (0,0,0,0,175819,3531), 'Star Marines': (0,0,46817,4107,66059,19000),
 'Space Hex': (0,0,15822,1648,4980,3576), 'Duck Warriors': (0,0,3468,-602,125,125), 'Gear War': (0,0,944,-2644,684,684),
 'Clash': (0,0,729,204,559,314), 'Puppet Soccer 2': (0,0,563,-1348,288,288), 'Underbite': (0,0,379,-2375,61,61),
 'Goblins': (0,0,182,-437,5,5), 'Age of Zombie': (0,0,1227,570,533,430), 'Puppet Cards Manager': (0,0,73,73,295,295),
 'Puppet Hockey': (0,0,7,7,233,233), 'Robot Squad': (0,0,200,200,23304,5141),
}
# skupiny: J jádro, U upgrade živé hry, P Puppet, O obnovit, Z stránka pro nový titul, L u ledu, T test/koncept/partner
G = {'J':'jádro','U':'upgrade','P':'Puppet','O':'obnovit','Z':'stránka pro nový titul','L':'u ledu','T':'test, koncept'}
ST = {'P':'živá','U':'nezveřejněná','R':'odstraněná Googlem','S':'pozastavená Googlem','T':'v testu','D':'koncept'}
# (název, package, stav, policy, MAD 30 d, akvizice 30 d, klíč CF, skupina, poznámka)
GAMES = {
'HIA (Hyper Idle Arcade Games)': [
 ('Agent Hero: Action Hitmaster','com.noxgames.hitman.hero.arpg','U',0,10,8,'Agent Hero','Z','nikdy neuspěla; nová hra ve stylu MF'),
 ('Banana and Cat Memes: My Cat','banana.cat.memes','S',0,257,40,'Banana','L','zavřená Googlem, nic nedělat'),
 ('Cute Animals: Pet Doctor','com.noxgames.merge.cute.animals','U',0,585,776,'Pet Doctor','Z','idle arcade z koupeného asset packu; jednoduchý spinoff nanovo, PoC idle arcade na jejích vizuálech'),
 ('Dark Deck Dragon Loot Cards','com.noxgames.DarkDeckDragonCard','R',0,17,10,None,'O','naše první karetní hra'),
 ('Little Sugar Hero: Idle Tower','little.sugar.hero','U',2,0,0,'Little Sugar','Z','koncept Idle Archer (věž uprostřed), nikdy neuspěla'),
 ('Merge Airplane 2: Plane Merger','com.noxgames.merge.air.planes.airline.money','P',0,3070,2600,'Airplane 2','U','**první hra NoxEngine v produkci**'),
 ('Merge Animals Zoo: Safari Park','com.noxgames.merge.puppet.soccer','U',2,215,165,'Animals Zoo','O','merge se zvířátky, sedí na nový formát'),
 ('Merge Cyber Car: Highway Racer','com.noxgames.merge.cyber.cars','R',0,276,119,'Cyber Car','O',''),
 ('Merge Fluffy Animals: Egg pets','com.noxgames.merge.pizza','P',0,5880,4340,'Fluffy','U',''),
 ('Merge Jewels: Gems Merger Game','com.noxgames.merge.jewels','R',4,15,35,'Jewels','O',''),
 ('Merge Shark: Idle Shark Games','com.noxgames.merge.shark.collect.clicker.fun','R',0,63,51,'Shark','O',''),
 ('Merge Spaceship: Starfield','com.noxgames.merge.scifi.space.ships','R',2,109,78,'Spaceship','O','NoxEngine krok 1'),
 ('Monster Defense: Merge & Fight','toilet.defense.tower','R',2,111,107,'Monster Defense','O','Skibidi Merge Master, obnovit na hotové šabloně'),
 ('Nox Air Hockey: Ice Cup','com.NOXGAMES.NoxAirHockey','P',1,1,8,None,'L','formát nedává smysl'),
 ('Puppet Football Clicker','com.Noxgames.PuppetFootballClicker','R',1,1,2,None,'Z','nápad: merge s běhajícími fotbalisty'),
 ('Superhero Stickman: Stick Hero','com.noxgames.stickman.superhero.rpg','U',2,345,150,'Stickman','Z','Archero styl z původního Magera; téma předěláme do stylu MF gameplaye'),
 ('Tank Games: Merge Warzone Army','toilet.merge.master','U',2,329,104,'Tank Games Warzone','L','Merge Master s tanky (dvě armády), skibidi téma; necháme u ledu'),
 ('Zombie City Defense','com.noxgames.merge.apocalypse','U',2,47,53,'Zombie City','Z','experiment; libovolná hotová šablona v zombie tématu'),
],
'Master Play': [
 ('Car Race: 3D Racing Cars Games','car.race.master','P',0,205000,154000,'Car Race','J','remake v NoxEngine, šablona Car Race'),
 ('The Auditor: Rogue Deckbuilder','com.mojimancer.roguelike.dungeon.deckbuilder.auditor','T',1,29,80,None,'L','experiment; jen když se konceptu někdo ujme'),
 ('Clash of Cultures: TD Mayhem','rise.of.clash.cultures.empire.fights','R',4,13,11,'Clash','O','předělaný Age of Tanks; přes NoxEngine, hra zůstane stejná'),
 ('Merge Truck: Monster Truck','com.noxgames.merge.truck','P',1,244000,219000,'Merge Truck','U','největší propad'),
 ('Goblins & Gears: Tower Defense','td.mecha.goblins.fortress.war.battle','U',0,1,2,'Goblins','O','MF s nedoladěným tématem; remake a doladit téma'),
 ('Underbite: Rat Rumble Idle War','rat.war.battle.wheel.fight.arena','R',5,15,21,'Underbite','Z','koncept s koly se neosvědčil; stránka jako volný prostor pro budoucí experimenty'),
 ('Blossom Sorting: Flower Puzzle','(koncept)','D',0,0,0,None,'L','puzzle neřešíme'),
 ('Sunny Slots Casino','com.noxplay.slot.machines.sunny','R',0,91,25,None,'L','sloty nechceme'),
 ('Spinner Slots Fidget Casino','com.noxplay.slot.machines.spinner','U',0,15,6,None,'L','sloty nechceme'),
 ('Puppet Football Fighters - PvP','com.noxplay.PuppetFootballFighters','R',2,4,10,None,'L','mrtvý koncept'),
 ('Puppet Soccer Zoo - Football','com.noxplay.PuppetSoccerZoo','R',2,31,13,None,'P','obnovit'),
 ('Card Crushers: Deck PvP Battle','com.noxplay.card.crushers.ccg','R',2,18,16,'Card Crushers','O','karetní hra, obnovit spolu se Shadow Deck a Dark Deck'),
],
'NOXGAMES': [
 ('2048 Epic Story','com.noxgames.epicstory','U',0,0,0,None,'L','starý koncept'),
 ('Age of Duck Warriors: War Game','age.of.ducks.warriors.battlefield.td','P',2,488,401,'Age of Duck','U','klasický Age of, šablona hotová'),
 ('Age of Robots: Superhero Wars','age.of.robots.superheroes.battle.td','P',1,9220,5210,'Age of Robots','U','předělat na klasický Age of'),
 ('Age of Tanks Warriors: TD War','age.of.tanks.warriors.battlefield.td','P',0,40300,34200,'AoT','J','remake, šablona připravená'),
 ('Age of Zombie Warriors: TD War','age.of.zombie.warriors.battlefield.td','R',4,22,22,'Age of Zombie','O','obnovit, remake nutný'),
 ('Assassin Hero: Infinity Blade','com.noxgames.assassin.hero.shadow.hunter.arpg','P',0,949,778,'Assassin','U','reskin MF v jeho tématu'),
 ('Capybara Cube Blast 3D Puzzle','capybara.cube.castle.block.puzzle','P',0,138,129,None,'L','experiment, neřešíme'),
 ('Cookie Hero: Gingerbread Man','com.noxgames.cookie.hero.gingerbread.man.arpg','R',0,2,8,'Cookie','L','+ koncept'),
 ('Craft 10','com.NOXGAMES.Craft10','U',0,0,0,None,'L','starý koncept'),
 ('Duck Warriors: Merge War Games','duck.merge.master.survival.war.battle','P',1,219,264,'Duck Warriors','U','Merge Master, šablona hotová'),
 ('Exotic Fruit-Meet Horned Melon','com.noxgames.ExoticFruit','U',0,0,0,None,'L','starý koncept'),
 ('Family Adventure Idle Survival','family.adventure.island.idle.survival','R',5,63,29,'Family Adventure','Z','jako Pet Doctor: idle arcade s využitím jejích assetů'),
 ('Fantasy Finger Football','com.noxgames.fantasy.finger.football.soccer','R',2,1,4,None,'L',''),
 ('Flappy Footballer-Hand Puppets','com.noxgames.FlappyFootballer','U',0,0,0,None,'L','starý koncept'),
 ('Gear War: Idle Tank Hero Fight','gear.war.hero.tank.merge.fight.arena','P',0,312,332,'Gear War','Z','koncept nefunguje; stránka jako volný prostor pro budoucí experimenty'),
 ('Hex Get 10','com.NOXGAMES.HexGet10','U',0,1,0,None,'L','starý koncept'),
 ('Hex Polis (starý)','com.noxgames.hex.civ.strategy','U',0,4,27,'Hex Polis','L','nic tam není'),
 ('Hexapolis: Civilization Wars','com.noxgames.hex.polis.civilization.empire','P',0,33000,34000,'Hexapolis','J','zůstává v Unity, update a upgrady SGB; Hexapolis 2 jako samostatná hra'),
 ('Hockey Runner-Ice Puppets','com.NOXGAMES.HockeyRunner','U',0,0,0,None,'L','starý koncept'),
 ('Jerk Striker: Crazy Ball Kicks','com.noxgames.cool.puppet.football.star','R',0,6,5,None,'L',''),
 ('Johnny Spider: Shooter Games','com.noxgames.one.shot.hero','R',2,238,169,'Johnny Spider','L','nic'),
 ('Mad Puppet Racing - Big Up Hill','air.com.noxgames.MadPuppetUphillRacing','U',0,12,1,None,'L','hill climb necháme'),
 ('Mad Puppet Racing - Big Nox Hill','air.com.noxgames.MadPuppetRacing','S',0,0,0,None,'L','pozastavená'),
 ('Mage Legends: Wizard Archer','com.noxgames.mage.hero','P',0,670,763,'Mage','U','místo Archer stylu reskin MF'),
 ('Mecha Fortress: Tower Defense','mech.fortress.tower.defense.hero.war','P',0,20700,16500,'Mecha','J','zůstává v Unity, upgrady SGB'),
 ('MeowCup Field Hockey offline','com.meowcup.field.hockey','P',0,37,51,None,'L','experiment, neřešíme'),
 ('Merge AirPlane: Plane Merger','com.noxgames.merge.air.plane','P',0,26000,25900,'AirPlane','U',''),
 ('Merge Burger: Tycoon Merger','com.noxgames.merge.burger','R',0,32,22,'Burger','O',''),
 ('Merge Cute Animals: Pets Games','com.noxgames.merge.sandwich','P',0,25700,24000,'Cute Pets','U',''),
 ('Merge Master Tanks: Tank wars','com.noxgames.merge.tanks','P',1,181000,175000,'Merge Master Tanks','U','šablona připravená'),
 ('Merge Muscle Car: Cars Merger','com.noxgames.merge.muscle.car.tycoon','P',0,4160,3380,'Muscle','U',''),
 ('Merge Neon Car: Idle Car Merge','com.noxgames.merge.neon.car','P',0,74200,60600,'Neon','U',''),
 ('Merge OldApocalypse','com.noxgames.merge.apocalypse.mad.car.garage','T',0,0,0,None,'L','neřešíme'),
 ('Merge Tanks: Fortress Defense','com.noxgames.merge.tanks2','P',0,1380,1500,'Merge Tanks 2','U','vylepšit, co tam je; opravit ANR 4,67 %'),
 ('Merge Viking Weapons','(koncept)','D',0,0,0,None,'L','koncept'),
 ('NoxType: Retro Space Shooter','com.noxgames.noxtype','U',0,0,0,None,'L','starý koncept'),
 ('Puppet Football Card Manager','com.noxgames.puppet.head.card.football.manager','R',2,34,10,'Puppet Cards Manager','L',''),
 ('Puppet Ice Hockey: Pond Head','air.com.noxgames.PuppetHockey','P',0,9230,4780,'Puppet Hockey','P','nová iterace'),
 ('Puppet Runner-Hand Footballers','com.NOXGAMES.PuppetRunner','U',0,0,0,None,'L','starý koncept'),
 ('Puppet Soccer - Football','air.com.noxgames.PuppetSoccer2014','P',0,63600,19000,'Puppet Soccer','P','nová verze'),
 ('Puppet Soccer 2: Football Games','puppet.soccer.head.football.sports','P',2,2790,3020,'Puppet Soccer 2','P',''),
 ('Puppet Soccer Clash','com.noxgames.sports.puppet.soccer.star.hero','R',0,0,0,None,'L',''),
 ('Puppet Soccer Football 2015','air.com.spilgames.PuppetSoccerChampions2015','U',0,205,31,None,'P','předělat pro Puppet Soccer'),
 ('Puppet Soccer: Champs League','air.com.noxgames.PuppetSoccerChampions','U',2,36200,1160,'Puppet Champs','P','předělat pro Puppet Soccer; 36 tis. MAD'),
 ('Puppet Soccer: Manager','air.com.noxgames.PuppetFootballLeagueSpain','R',1,26,23,None,'L',''),
 ('Racing game (Crazy Golf Cart)','air.com.noxgames.CrazyGolfCartHD','U',0,0,0,None,'L','starý koncept'),
 ('Robot Merge Master: Car Games','com.noxgames.battle.car.tycoon','P',1,232000,224000,'Robot Merge','U','předělat s jejím artem na šabloně Merge Master'),
 ('Sector Defense: Roguelike TD','sector.tower.defense.roguelike.alien.survival','P',0,70000,46400,'Sector','J','zůstává v Unity, upgrady SGB'),
 ('Shadow Deck: Magic Heroes CCG','com.noxgames.shadow.deck.card.ccg','P',0,1870,2140,'Shadow Deck','U','třetí karetní hra: jeden systém, tři grafická témata'),
 ('Slot Machines: Wild Casino HD','slot.machines.wild','R',2,263,52,None,'L','sloty nechceme'),
 ('Space Hex: War Merge Shooter','space.ship.galaxy.idle.attack.td.shooter','P',2,154,208,'Space Hex','U','do NoxEngine jako typ hry: další reskiny, upgrade ekonomiky'),
 ('Star Marines: War Invasion TD','space.galaxy.invasion.iron.machines.war','P',1,669,449,'Star Marines','U','koncept MF; obnovit s původním artem'),
 ('Summer Slots - Casino Machines','com.noxgames.slot.machines.lucky','S',0,0,0,None,'L','pozastavená, sloty'),
 ('Summoner Storm: Tower Conquest','summoner.storm.wizard.kingdoms','R',0,17,27,'Summoner','O','koupená od jiného vývojáře; obnovit, dobře se reskinuje; migrace'),
 ('Tank Survivor: Battle Arena io','tank.survivor.shooting.battle.arena','R',4,16,1,'Tank Survivor','Z','stránka pro Tank Survivor nebo tankový arena battler (CPI-38, CPI-46)'),
 ('Tanks Arena io: Craft & Combat','com.noxgames.tank.arena.cartoon.pvp','P',0,39600,40100,'Tanks Arena','J','remake v NoxEngine do Valentýna (14. 2.)'),
 ('Terra Hex','com.noxgames.terra.hex','R',0,3,6,None,'L','nic'),
 ('Tiny Drift','com.NOXGAMES.TinyDrift','U',0,0,0,None,'L','starý koncept'),
 ('Tiny Totem Tap','air.com.noxgames.tinytotems','U',0,0,0,None,'L','starý koncept'),
 ('Voldemort','com.temp.voldemort','T',0,0,0,None,'T','interní test'),
 ('War Hex: Army men & tactics','com.noxgames.war.hex.world.war','R',4,74,77,'War Hex','O','reskin Hexapolisu s tradičnější metou, moderní válečný combat'),
 ('Wild West Hero: Cowboy RPG','com.noxgames.wild.west.hero.gunfighter.cowboy','R',0,14,13,'Wild West','Z','hra typu Mage Legends; udělat z ní MF hru'),
 ('Zombie Hero','(koncept)','D',0,0,0,None,'L','nikdy nevyšlo'),
 ('Puppet Tennis','air.com.noxgames.PuppetTennis','R',2,5,6,None,'P','až bude Puppet šablona'),
],
'ARCADE IDLE Casual Games': [
 ('Robot Squad: Tower Defense TD','robot.squad.heroes.tower.defense.battle.td','P',0,0,0,'Robot Squad','U','experimentální reskin MF do robotů, předělat do NoxEngine na šabloně Sector; MAD chybí v exportu'),
],
}

# Šablona v NoxEngine, na které hru oživíme (rozhodnutí Davida 15. 12. pro všechny účty)
TPL = {
 'MF': ('Mecha Fortress / Sector (TD)', 'hotová se Sectorem'),
 'MERGE': ('Nový merge formát (Jirkův koncept)', 'vzniká, první hra Merge Airplane 2'),
 'MM': ('Merge Master (dvě armády)', 'hotová v NoxEngine'),
 'AGE': ('Age of (TD)', 'z remaku Age of Tanks'),
 'IDLE': ('Idle arcade', 'proof of concept na vizuálech Pet Doctor, inspirace Kingshot'),
 'CARD': ('Karetní hra', 'připravit (card game template)'),
 'CAR': ('Car Race (závody)', 'připravit (Car Race template)'),
 'PUP': ('Puppet Soccer', 'připravit (Puppet Soccer template)'),
 'SPACEHEX': ('Space Hex (merge shooter)', 'z remaku Space Hex'),
 'HEX': ('Hexapolis styl v NoxEngine', 'připravit'),
 'SUMMON': ('Summoner Storm', 'připravit (Summoner Storm template)'),
 'SAME': ('Stejná hra v NoxEngine', 'republish s drobnými úpravami'),
 'ANY': ('Libovolná hotová šablona', 'podle tématu'),
}
SAB = {
 'Agent Hero: Action Hitmaster':'MF', 'Cute Animals: Pet Doctor':'IDLE', 'Dark Deck Dragon Loot Cards':'CARD',
 'Little Sugar Hero: Idle Tower':'MF', 'Merge Airplane 2: Plane Merger':'MERGE', 'Merge Animals Zoo: Safari Park':'MERGE',
 'Merge Cyber Car: Highway Racer':'MERGE', 'Merge Fluffy Animals: Egg pets':'MERGE', 'Merge Jewels: Gems Merger Game':'MERGE',
 'Merge Shark: Idle Shark Games':'MERGE', 'Merge Spaceship: Starfield':'MERGE', 'Monster Defense: Merge & Fight':'MM',
 'Puppet Football Clicker':'MERGE', 'Superhero Stickman: Stick Hero':'MF',
 'Zombie City Defense':'ANY', 'Car Race: 3D Racing Cars Games':'CAR', 'Clash of Cultures: TD Mayhem':'AGE',
 'Merge Truck: Monster Truck':'MERGE', 'Goblins & Gears: Tower Defense':'MF', 'Puppet Soccer Zoo - Football':'PUP',
 'Card Crushers: Deck PvP Battle':'CARD', 'Robot Squad: Tower Defense TD':'MF', 'Shadow Deck: Magic Heroes CCG':'CARD',
 'Age of Duck Warriors: War Game':'AGE', 'Age of Robots: Superhero Wars':'AGE', 'Age of Tanks Warriors: TD War':'AGE', 'Age of Zombie Warriors: TD War':'AGE',
 'Assassin Hero: Infinity Blade':'MF', 'Mage Legends: Wizard Archer':'MF', 'Wild West Hero: Cowboy RPG':'MF', 'Duck Warriors: Merge War Games':'MM',
 'Merge Master Tanks: Tank wars':'MM', 'Family Adventure Idle Survival':'IDLE', 'Merge AirPlane: Plane Merger':'MERGE', 'Merge Burger: Tycoon Merger':'MERGE',
 'Merge Cute Animals: Pets Games':'MERGE', 'Merge Muscle Car: Cars Merger':'MERGE', 'Merge Neon Car: Idle Car Merge':'MERGE', 'Robot Merge Master: Car Games':'MM', 'Star Marines: War Invasion TD':'MF',
 'Merge Tanks: Fortress Defense':'SAME', 'Puppet Ice Hockey: Pond Head':'PUP', 'Puppet Soccer - Football':'PUP', 'Puppet Soccer 2: Football Games':'PUP',
 'Puppet Soccer Football 2015':'PUP', 'Puppet Soccer: Champs League':'PUP', 'Puppet Tennis':'PUP', 'Space Hex: War Merge Shooter':'SPACEHEX',
 'Summoner Storm: Tower Conquest':'SUMMON', 'War Hex: Army men & tactics':'HEX',
}

def pot(cf, grp):
    """Potenciál navíc ročně, tis. USD: 25 % (konzervativně) až 50 % (cílově) rozdílu mezi
    nejlepším příspěvkem 2024/2025 a posledními 12 měsíci. Jen pro upgrade a obnovu."""
    if grp not in 'UO' or not cf: return (0, 0)
    gap = max(max(cf[1], cf[3]) - cf[5], 0) / 1000
    return (0.25 * gap, 0.5 * gap)

k = lambda x: '0' if not x else (f'{x/1000:.0f}' if abs(x) >= 9500 else f'{x/1000:.1f}').replace('.', ',')
num = lambda x: '0' if not x else ((f'{x/1000:.0f}' if x >= 10000 else f'{x/1000:.1f}'.replace('.', ',')) + ' tis.' if x >= 1000 else str(x))
out, rows = [], []
tot = {}
for acc, games in GAMES.items():
    out += [f'### {acc} ({len(games)} ' + ('hra' if len(games) == 1 else 'hry' if len(games) < 5 else 'her') + ')', '',
            '| Hra | Stav | MAD | Tržby 24 / 25 / 12 m | Příspěvek nejlépe / 12 m | Skupina | Potenciál ročně | Šablona a poznámka |',
            '|---|---|---|---|---|---|---|---|']
    ORDER = 'PTURSD'
    HEAD = {'P': 'Živé', 'T': 'V testu', 'U': 'Nezveřejněné', 'R': 'Odstraněné Googlem', 'S': 'Pozastavené Googlem', 'D': 'Koncepty'}
    last = None
    for (n, pkg, st, pol, mad, acq, key, grp, note) in sorted(games, key=lambda g: (ORDER.index(g[2]), -max((CF.get(g[6]) or (0,)*6)[4], g[4] / 10))):
        if st != last:
            out.append(f'| **{HEAD[st]} ({sum(1 for g in games if g[2] == st)})** | | | | | | | |')
            last = st
        cf = CF.get(key)
        p = pot(cf, grp)
        s = ST[st] + (f' ({pol} policy)' if pol else '')
        tr = ' / '.join(k(x) for x in (cf[0], cf[2], cf[4])) if cf else ''
        pr = (k(max(cf[1], cf[3])) + ' / ' + k(cf[5])) if cf else ''
        pt = (f'{p[0]:.0f} až {p[1]:.0f}' if p[1] >= 1 else ('< 1' if p[1] > 0 else '')).replace('.', ',')
        tpl = TPL[SAB[n]][0] if n in SAB else ''
        cell = ('**' + tpl + '**' + ('; ' + note if note else '')) if tpl else note
        out.append(f'| {n} | {s} | {num(mad)} | {tr} | {pr} | {G[grp]} | {pt} | {cell} |')
        rows.append([acc, n, pkg, ST[st], pol, mad, acq] + (list(cf) if cf else ['']*6) + [G[grp], round(p[0], 1), round(p[1], 1), note])
        t = tot.setdefault(grp, [0, 0, 0, 0]); t[0] += 1; t[1] += p[0]; t[2] += p[1]; t[3] += (cf[5] if cf else 0)
    out.append('')
WHAT = {
 'J': ('Hry, které nesou firmu. Mají vlastní plán, oživení se jich netýká.', 'Mecha Fortress, Sector, Hexapolis, Tanks Arena, Age of Tanks, Car Race'),
 'U': ('Živé hry, které v portfoliu zůstávají. Všechny převedeme na NoxEngine (remake a drobné úpravy), merge hry dostanou nový merge formát jako update stejné aplikace. Peníze navíc dají hlavně ty, které proti nejlepšímu roku spadly.', 'Merge Truck, Robot Merge Master, Merge Neon Car, Assassin Hero, Star Marines'),
 'P': ('Puppet hry: hodně hráčů, skoro žádné tržby. Samostatný projekt, remake s reklamami a nákupy.', 'Puppet Soccer, Puppet Soccer: Champs League, Puppet Ice Hockey'),
 'O': ('Stažené hry, které vrátíme ve stejném žánru na šabloně v NoxEngine, dávkově, až bude hotová pipeline.', 'Merge Animals Zoo, Dark Deck, Clash of Cultures'),
 'Z': ('Stažené nebo nezveřejněné hry, na jejichž stránce v obchodě uděláme jinou hru: nový titul nebo spinoff na hotové šabloně.', 'Agent Hero, Superhero Stickman, Cute Animals: Pet Doctor, Underbite'),
 'L': ('Hry, které nevracíme: zavřené nebo pozastavené Googlem (riziko pro celý účet), sloty, puzzle, staré hry z let 2015 až 2018 a koncepty, kterých se nikdo neujal (The Auditor).', 'Banana and Cat Memes, Nox Air Hockey, Sunny Slots'),
 'T': ('Interní testy a nedokončené koncepty, neřešíme.', 'NoxHub, Voldemort, HexaFort'),
}
summary = ['| Skupina | Her | Co s nimi uděláme | Příklady | Vydělávají dnes za rok | Navíc za rok po oživení |', '|---|---|---|---|---|---|']
for g in 'JUPOZLT':
    t = tot.get(g, [0, 0, 0, 0])
    pt = '12 až 25 (odhad níže)' if g == 'P' else (f'{t[1]:.0f} až {t[2]:.0f}' if t[2] >= 1 else '')
    summary.append(f'| **{G[g]}** | {t[0]} | {WHAT[g][0]} | {WHAT[g][1]} | {k(t[3])} | {pt} |')
summary.append(f'| **Celkem** | **{sum(t[0] for t in tot.values())}** | | | **{k(sum(t[3] for t in tot.values()))}** | **{sum(t[1] for t in tot.values()):.0f} až {sum(t[2] for t in tot.values()):.0f} bez Puppet** |')
tpl_rows = ['| Šablona v NoxEngine | Stav | Her | Hry |', '|---|---|---|---|']
for kk, (nm, st_) in TPL.items():
    gs = [n for n, t in SAB.items() if t == kk]
    tpl_rows.append(f'| **{nm}** | {st_} | {len(gs)} | {", ".join(gs)} |')
open(os.path.join(HERE, 'portfolio_tabulky.md'), 'w').write('\n'.join(summary) + '\n\n<!--SPLIT-->\n\n' + '\n'.join(out) + '\n\n<!--SPLIT-->\n\n' + '\n'.join(tpl_rows))
with open(os.path.join(HERE, 'portfolio.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['ucet','hra','package','stav','policy','mad_30d','akvizice_30d','trzby_2024','prispevek_2024','trzby_2025','prispevek_2025','trzby_12m','prispevek_12m','skupina','potencial_kons_tis','potencial_cil_tis','poznamka'])
    w.writerows(rows)
print('\n'.join(summary))
