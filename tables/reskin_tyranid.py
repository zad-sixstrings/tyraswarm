#!/usr/bin/env python3
"""
One-shot reskin of Swarm Simulator's game text into a Tyranid hive fleet.

Only player-visible text (label/plural/description/lol/verbs) changes. Internal
unit and upgrade names stay as they were, so saves, formulas and the
views/desc/<name>.html templates keep working.

Run from the repo root:  python3 tables/reskin_tyranid.py
It is idempotent: running it twice gives the same result.
"""
import json
import re
from pathlib import Path

SRC = Path(__file__).parent / "src"

# name -> (label, plural, description or None to keep, lol, verbs or None to keep)
SPAWN = ("spawn", "spawning", "spawns")
GROW = ("grow", "growing", "grows")
UNITS = {
    "meat": ("biomass", "biomass",
             "Raw organic matter. Every creature of the hive fleet is built from biomass, and every world is just more of it.",
             "All flesh is the Hive Mind's. It simply hasn't collected yet.",
             ("harvest", "harvesting", "harvests")),
    "larva": ("larva", "larvae",
              "Unformed spawn of the hive fleet. The Hive Mind shapes them into whatever organism the swarm needs.",
              "Why not \"larvas\", English?", None),
    "cocoon": ("cocoon", "cocoons", None, "Enemy COCOON used HARDEN!", None),
    "territory": ("territory", "territory", None, "", ("infest", "infesting", "infests")),
    "nexus": ("synapse node", "synapse nodes", None,
              "A small, glowing knot of the Shadow in the Warp. Do not stare directly into it.", None),
    "premutagen": ("mutagen (unabsorbed)", "mutagen (unabsorbed)", None,
                   "Stolen genetic code, waiting in the reclamation pools to be digested.", None),
    # --- biomass tier ---
    "drone": ("ripper", "rippers",
              "Rippers are the smallest and simplest organisms of the hive fleet. Writhing swarms of them strip the land of biomass to feed the swarm.",
              "Lots of teeth. Very little brain.", SPAWN),
    "queen": ("tervigon", "tervigons",
              "Huge brood-creatures that spawn rippers from their swollen birthing sacs.",
              "Mother of thousands. Literally.", SPAWN),
    "nest": ("brood chamber", "brood chambers",
             "Living chambers of chitin and sinew where tervigons gestate.",
             "Warm, damp, and smells exactly how you'd expect.", ("grow", "growing", "grows")),
    "greaterqueen": ("norn queen", "norn queens",
                     "Vast bio-engineering organisms. Norn queens sculpt new brood chambers from raw biomass.",
                     "Can't think of a name? Pick another creature and make it enormous!", SPAWN),
    "hive": ("capillary tower", "capillary towers",
             "Colossal feeding towers that reach from the hive ships to the surface below, siphoning biomass into orbit. Norn queens are born within them.",
             "The world tilts, slightly, as its oceans are drunk away.", ("raise", "raising", "raises")),
    "hivequeen": ("dominatrix", "dominatrices",
                  "The synaptic overseers of a hive fleet's living ships, directing the growth of new capillary towers.",
                  "Managers managing managers managing managers.", SPAWN),
    "empress": ("hive ship", "hive ships",
                "Living void-craft the size of cities. The mightiest organisms your hive fleet has grown so far.",
                "There is no 'inside'. There is only 'stomach'.", GROW),
    "prophet": ("neurothrope", "neurothropes",
                "Psychic organisms that channel the will of the Hive Mind - yet, for now, they hear only silence.",
                "Heavens and goddesses never really made much sense for a swarm, did they?", GROW),
    "goddess": ("zoanthrope", "zoanthropes",
                "Floating brains wrapped in psychic power. They are the building blocks of a greater hive intelligence.",
                "Big brain. Tiny body. Relatable.", GROW),
    "pantheon": ("maleceptor", "maleceptors",
                 "Clusters of synaptic tissue that broadcast crushing psychic waves, bending the minds of lesser organisms.",
                 "Their trick for avoiding headaches is to be the headache.", GROW),
    "pantheon2": ("psychic choir", "psychic choirs",
                  "Thousands of synapse creatures linked in a single psychic harmony, acting as one entity.",
                  "They only know one song. You do not want to hear it.", GROW),
    "pantheon3": ("shadow in the warp", "shadows in the warp",
                  "Your synaptic choirs have formed a single, primitive intelligence. Its shadow smothers the warp, and its psychic might directly controls several hundred lesser organisms.",
                  "Astropaths really hate this one.", GROW),
    "pantheon4": ("hive consciousness", "hive consciousnesses",
                  "Mature hive consciousnesses control thousands of lesser organisms, and their capacity for planning is dramatically improved.",
                  "Do hive consciousnesses dream of electric rippers?", GROW),
    "pantheon5": ("gestalt", "gestalts",
                  "Multiple hive consciousnesses merge into a single, greater being.",
                  "By your powers combined...", GROW),
    "overmind": ("hive mind", "hive minds",
                 "The Hive Mind psychically controls every organism of your hive fleet. Growing more manifestations merely increases its influence; all belong to the same being, the same insatiable hunger. Your swarm now exists to serve the will of the Hive Mind.",
                 "It has no name. It needs no name. It is hungry.", GROW),
}
for i, numeral in [(2, "II"), (3, "III"), (4, "IV"), (5, "V"), (6, "VI")]:
    UNITS["overmind%d" % i] = (
        "hive mind %s" % numeral, "hive mind %ss" % numeral,
        "The Great Devourer stirs. Galaxies are only a meal; this is only an appetiser.",
        "And here's where I ran out of ideas.", GROW)

# --- army tier ---
ARMY = {
    "swarmling": ("hormagaunt", "hormagaunts",
                  "The most numerous warriors of the hive fleet. Hormagaunts slash at foes with scything talons, and are vicious in large numbers.",
                  "For every one you kill, ten more were already on their way."),
    "stinger": ("gargoyle", "gargoyles",
                "Weak flying warriors. They blot out the sky in flocks, spitting venom and flesh-borer beetles.",
                "Reasonably smart critters - they consistently earn a 3.0 GPA."),
    "spider": ("lictor", "lictors",
               "Chameleonic stalkers that lurk unseen, then strike from ambush with barbed flesh-hooks and feeder tendrils.",
               "Four legs good. Six talons better."),
    "mosquito": ("venomthrope", "venomthropes",
                 "Drifting horrors wreathed in toxic spore clouds, poisoning larger prey they cannot kill outright.",
                 "These guys really stink."),
    "locust": ("genestealer", "genestealers",
               "Swift, ripping killers whose claws can carve through armour. Anything in their path is devoured.",
               "Preceded by a cult, followed by a fleet."),
    "roach": ("carnifex", "carnifexes",
              "Living battering rams encased in thick chitin. A carnifex is nearly impossible to kill.",
              "Screaming killers, they're called. They earned it."),
    "giantspider": ("haruspex", "haruspexes",
                    "Gigantic devouring beasts that scoop up their prey with whiplash tongues and swallow it whole.",
                    "Rest assured that you do not swallow eight of these per year while sleeping."),
    "centipede": ("trygon", "trygons",
                  "Enormous serpentine burrowers that tunnel beneath the enemy lines, crackling with bio-electricity.",
                  "Hi Mom!"),
    "wasp": ("harpy", "harpies",
             "Shrieking winged monsters, far more aggressive than gargoyles and much better hunters.",
             "I can't believe you're actually reading this."),
    "devourer": ("mawloc", "mawlocs",
                 "Huge burrowing horrors that erupt from beneath the earth to swallow their prey before it can react.",
                 "Extra fun in hardcore leagues and fractured maps."),
    "goon": ("hive tyrant", "hive tyrants",
             "Winged synaptic monsters that rule the skies and lead the swarm into battle by force of will.",
             "They like spreadsheets too."),
}
for k, (label, plural, desc, lol) in ARMY.items():
    UNITS[k] = (label, plural, desc, lol, SPAWN)

# --- energy tier ---
UNITS["nightbug"] = ("warp leech", "warp leeches", None,
                     "Often seen in the company of an ice fairy, a singing sparrow, and a ball of darkness.", SPAWN)
UNITS["moth"] = ("psychneuein", "psychneuein", None,
                 "on the one ton temple bell / a moon-moth, folded into sleep, / sits still.", SPAWN)
UNITS["bat"] = ("malanthrope", "malanthropes", None,
                "\"Malanthropes aren't bugs!!\" \"Look, who's giving this report? You chowderheads... or me?!\"", SPAWN)

# --- mutation units ---
MUTANTS = {
    "mutantbat": ("malanthrope mutation", "malanthrope mutations"),
    "mutantnexus": ("psychneuein mutation", "psychneuein mutations"),
    "mutantmeat": ("biomass mutation", "biomass mutations"),
}
for k, (label, plural) in MUTANTS.items():
    UNITS[k] = (label, plural, None, None, None)

# --- upgrades: name -> label (and optional description) ---
UPGRADES = {
    "cocooning": (None, "Allows your larvae to encase themselves within cocoons. Cocooned larvae cannot morph into other organisms, and can still be cloned by Clone Larvae. You may cocoon and uncocoon your larvae whenever you wish."),
    "nexus1": ("grow synapse node", "Grow your first synapse node, which generates energy and allows you to unleash basic psychic powers."),
    "nexus2": ("grow synapse node", "Grow your second synapse node, which generates more energy and unlocks several more psychic powers."),
    "nexus3": ("grow synapse node", "Grow your third synapse node, generating even more energy and unlocking more advanced powers."),
    "nexus4": ("grow synapse node", "Grow your fourth synapse node, generating even more energy and unlocking some of the most advanced powers available to your hive fleet."),
    "nexus5": ("grow synapse node", "Grow your fifth and final synapse node. All psychic powers are unlocked. Your synapse creatures cannot channel energy from more than five nodes; this is the limit of their power."),
    "meatrush": ("biomass rush", None),
    "mutatebat": ("mutate malanthropes", None),
    "mutatenexus": ("mutate psychneuein", None),
    "mutatemeat": ("mutate biomass", None),
    "clonearmy": ("ymgarl replication", None),
}

CHAIN = ["drone", "queen", "nest", "greaterqueen", "hive", "hivequeen", "empress", "prophet",
         "goddess", "pantheon", "pantheon2", "pantheon3", "pantheon4", "pantheon5", "overmind",
         "overmind2", "overmind3", "overmind4", "overmind5", "overmind6"]
BUILT = {"nest", "hive"}  # grown/raised rather than hatched


def plural(name):
    return UNITS[name][1]


def gen_upgrade_text(name, unittype):
    """Text for the per-unit generated upgrades: <x>prod, <x>twin, <x>empower."""
    if name.endswith("prod") and unittype in CHAIN:
        i = CHAIN.index(unittype)
        if i == 0:
            return "faster rippers", "Rippers harvest more biomass."
        p, lower = plural(unittype), plural(CHAIN[i - 1])
        return "faster " + p, "%s produce more %s." % (p[0].upper() + p[1:], lower)
    if name.endswith("twin") and unittype in UNITS:
        p = plural(unittype)
        verb = "grown" if unittype in BUILT or unittype in CHAIN[6:] else "spawned"
        desc = "Multiple %s are %s from each larva." % (p, verb)
        if unittype in CHAIN and CHAIN.index(unittype) + 1 < len(CHAIN):
            nxt = UNITS[CHAIN[CHAIN.index(unittype) + 1]][0]
            desc += " (This does not affect %s production.)" % nxt
        return "twin " + p, desc
    if name.endswith("empower") and unittype in UNITS:
        return "empower " + plural(unittype), None
    return None, None


ACHIEVEMENTS = {
    "expansion1": ("first landing", "Create your first expansion"),
    "expansion3": ("infestation", None),
    "expansion4": ("creeping", None),
    "drone1": ("a good start", "Spawn your first ripper"),
    "drone2": ("ripper swarm", "Spawn $REQUIRED rippers", "Rippers spawned by tervigons don't count."),
    "drone3": ("\"exponential\" growth", "Spawn $REQUIRED rippers", "Rippers spawned by tervigons don't count."),
    "queen1": ("mother of thousands", "Spawn your first tervigon"),
    "queen2": ("is this the real life?", "Spawn $REQUIRED tervigons", "Tervigons spawned by brood chambers don't count."),
    "queen3": ("don't stop me now", "Spawn $REQUIRED tervigons", "Tervigons spawned by brood chambers don't count."),
    "nest1": ("brood awakening", "Grow your first brood chamber"),
    "nest2": ("brood war", "Grow $REQUIRED brood chambers"),
    "nest3": ("final nesting place", "Grow $REQUIRED brood chambers"),
    "greaterqueen1": ("some are born great", "Spawn your first norn queen"),
    "greaterqueen2": ("norn again", "Spawn $REQUIRED norn queens"),
    "greaterqueen3": ("greater and greater", "Spawn $REQUIRED norn queens"),
    "hive1": ("tap the planet", "Raise your first capillary tower"),
    "hive2": ("drink it dry", "Raise $REQUIRED capillary towers"),
    "hive3": ("strip-mining", "Raise $REQUIRED capillary towers"),
    "hivequeen1": ("dominance", "Spawn your first dominatrix"),
    "hivequeen2": ("dominion", "Spawn $REQUIRED dominatrices"),
    "hivequeen3": ("domination", "Spawn $REQUIRED dominatrices"),
    "empress1": ("set sail", "Grow your first hive ship"),
    "empress2": ("armada", "Grow $REQUIRED hive ships"),
    "empress3": ("hive fleet", "Grow $REQUIRED hive ships"),
    "prophet1": ("1. collect larvae", "Grow your first neurothrope"),
    "prophet2": ("2. ?", "Grow $REQUIRED neurothropes"),
    "prophet3": ("3. psychic", "Grow $REQUIRED neurothropes"),
    "goddess1": ("brain in a jar", "Grow your first zoanthrope"),
    "goddess2": ("hover brains", "Grow $REQUIRED zoanthropes"),
    "goddess3": ("warp lance", "Grow $REQUIRED zoanthropes"),
    "pantheon1": ("bad vibes", "Grow your first maleceptor"),
    "pantheon2": ("ganglion", "Grow $REQUIRED maleceptors"),
    "pantheon3": ("mind over matter", "Grow $REQUIRED maleceptors"),
    "pantheon21": ("first harmony", "Grow your first psychic choir"),
    "pantheon22": ("backpropagation", "Grow $REQUIRED psychic choirs"),
    "pantheon23": ("in unison", "Grow $REQUIRED psychic choirs"),
    "pantheon31": ("lights out", "Grow your first shadow in the warp"),
    "pantheon32": ("astropathic silence", "Grow $REQUIRED shadows in the warp"),
    "pantheon33": ("lord have mercy", "Grow $REQUIRED shadows in the warp"),
    "pantheon41": ("one of us", "Grow your first hive consciousness"),
    "pantheon42": ("groupthink", "Grow $REQUIRED hive consciousnesses"),
    "pantheon43": ("swarm intelligence", "Grow $REQUIRED hive consciousnesses"),
    "pantheon51": ("gestalt shift", "Grow your first gestalt"),
    "pantheon52": ("more than the sum", "Grow $REQUIRED gestalts"),
    "pantheon53": ("cerebration time", "Grow $REQUIRED gestalts"),
    "overmind1": ("the hive mind wakes", "Grow your first hive mind"),
    "overmind2": ("great devourer", "Grow $REQUIRED hive minds"),
    "overmind3": ("the hunger", "Grow $REQUIRED hive minds"),
    "ascension2": ("interplanetary infestation", None),
    "ascension3": ("galactic appetite", None),
    "swarmling1": ("rush", "Spawn $REQUIRED hormagaunts"),
    "swarmling2": ("metabolic boost", "Spawn $REQUIRED hormagaunts"),
    "swarmling3": ("adrenal glands", "Spawn $REQUIRED hormagaunts", "Hormagaunts spawned by psychic powers don't count."),
    "stinger1": ("gargoyle watch", "Spawn $REQUIRED gargoyles"),
    "stinger2": ("blot out the sun", "Spawn $REQUIRED gargoyles"),
    "stinger3": ("flying circus", "Spawn $REQUIRED gargoyles", "Gargoyles spawned by psychic powers don't count."),
    "spider1": ("hide and seek", "Spawn $REQUIRED lictors"),
    "spider2": ("now you see me", "Spawn $REQUIRED lictors"),
    "spider3": ("pheromone trail", "Spawn $REQUIRED lictors", "Lictors spawned by psychic powers don't count."),
    "mosquito1": ("bad air", "Spawn $REQUIRED venomthropes"),
    "mosquito2": ("spore cloud", "Spawn $REQUIRED venomthropes"),
    "mosquito3": ("this achievement stinks", "Spawn $REQUIRED venomthropes", "Venomthropes spawned by psychic powers don't count."),
    "locust1": ("in the shadows", "Spawn $REQUIRED genestealers"),
    "locust2": ("purestrain", "Spawn $REQUIRED genestealers"),
    "locust3": ("game over, man", "Spawn $REQUIRED genestealers", "Genestealers spawned by psychic powers don't count."),
    "roach1": ("fex appeal", "Spawn $REQUIRED carnifexes"),
    "roach2": ("screamer-killer", "Spawn $REQUIRED carnifexes"),
    "roach3": ("unstoppable", "Spawn $REQUIRED carnifexes", "Carnifexes spawned by psychic powers don't count."),
    "giantspider1": ("big appetite", "Spawn $REQUIRED haruspexes"),
    "giantspider2": ("bottomless", "Spawn $REQUIRED haruspexes"),
    "giantspider3": ("and I'm just sitting here", "Spawn $REQUIRED haruspexes", "Haruspexes spawned by psychic powers don't count."),
    "centipede1": ("tunnel vision", "Spawn $REQUIRED trygons"),
    "centipede2": ("underground", "Spawn $REQUIRED trygons"),
    "centipede3": ("missile command", "Spawn $REQUIRED trygons", "Trygons spawned by psychic powers don't count."),
    "wasp1": ("shriek", "Spawn $REQUIRED harpies"),
    "wasp2": ("lightyear", "Spawn $REQUIRED harpies"),
    "wasp3": ("kill", "Spawn $REQUIRED harpies", "Harpies spawned by psychic powers don't count."),
    "devourer1": ("these things fly, right?", "Spawn $REQUIRED mawlocs"),
    "devourer2": ("or do they burrow?", "Spawn $REQUIRED mawlocs"),
    "devourer3": ("terror from the deep", "Spawn $REQUIRED mawlocs", "Mawlocs spawned by psychic powers don't count."),
    "goon1": ("tyranny", "Spawn $REQUIRED hive tyrants"),
    "goon2": ("wings of the swarm", "Spawn $REQUIRED hive tyrants"),
    "goon3": ("swarmlord", "Spawn $REQUIRED hive tyrants", "Hive tyrants spawned by psychic powers don't count."),
    "nexus1": ("phenomenal cosmic power", "Grow $REQUIRED synapse nodes"),
    "nexus2": ("power overwhelming", "Grow 5 synapse nodes"),
    "publictest1": ("public test v1.0", "Help test Swarm Simulator v1.0."),
    "therightquestion": ("signs point to yes", "Ask the right question", "The secret's out."),
}


def load(path):
    text = path.read_text()
    m = re.match(r"(?s)(.*?= )(\[.*\]);\n(.*)$", text)
    return m.group(1), json.loads(m.group(2)), m.group(3)


def save(path, pre, data, post):
    path.write_text(pre + json.dumps(data, indent=2, ensure_ascii=False) + ";\n" + post)


def main():
    p = SRC / "unittype" / "data.ts"
    pre, units, post = load(p)
    for u in units:
        spec = UNITS.get(u["name"])
        if not spec:
            continue
        label, plur, desc, lol, verbs = spec
        l = u["l"]
        l["label"], l["plural"] = label, plur
        if desc is not None:
            l["description"] = desc
        if lol is not None:
            l["lol"] = lol
        if verbs is not None:
            l["verb"], l["verbing"], l["verbone"] = verbs
    save(p, pre, units, post)

    p = SRC / "upgrade" / "data.ts"
    pre, ups, post = load(p)
    for u in ups:
        l = u["l"]
        label, desc = UPGRADES.get(u["name"], (None, None))
        if label is None and desc is None:
            label, desc = gen_upgrade_text(u["name"], u.get("unittype"))
        if label is not None:
            l["label"] = label
        if desc is not None:
            l["description"] = desc
    save(p, pre, ups, post)

    p = SRC / "achievement" / "data.ts"
    pre, achs, post = load(p)
    for a in achs:
        spec = ACHIEVEMENTS.get(a["name"])
        if not spec:
            continue
        l = a["l"]
        if spec[0] is not None:
            l["label"] = spec[0]
        if spec[1] is not None:
            l["description"] = spec[1]
        if len(spec) > 2:
            l["longdesc"] = spec[2]
    save(p, pre, achs, post)


if __name__ == "__main__":
    main()
