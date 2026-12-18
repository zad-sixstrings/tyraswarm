import * as C from "./codec";

const list: C.Achievement[] = [
  {
    "name": "tutorial",
    "l": {
      "description": "Finish the tutorial",
      "label": "tutorial complete",
      "longdesc": ""
    },
    "points": 50,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 5
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "expansion1",
    "l": {
      "description": "Create your first expansion",
      "label": "first landing",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "territory",
        "val": 1
      }
    ]
  },
  {
    "name": "expansion2",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "vast expanse",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 20
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 1
      }
    ]
  },
  {
    "name": "expansion3",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "infestation",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 50
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 5
      }
    ]
  },
  {
    "name": "expansion4",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "creeping",
      "longdesc": ""
    },
    "points": 40,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 100
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 20
      }
    ]
  },
  {
    "name": "expansion5",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "no vacancy",
      "longdesc": ""
    },
    "points": 50,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 200
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 50
      }
    ]
  },
  {
    "name": "expansion6",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "diminishing returns",
      "longdesc": ""
    },
    "points": 60,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 500
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 100
      }
    ]
  },
  {
    "name": "expansion7",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "we have become as a vapor",
      "longdesc": ""
    },
    "points": 70,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 1000
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 200
      }
    ]
  },
  {
    "name": "expansion8",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "imperialus conceptus",
      "longdesc": ""
    },
    "points": 80,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 2000
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 500
      }
    ]
  },
  {
    "name": "expansion9",
    "l": {
      "description": "Have $REQUIRED expansions at once",
      "label": "manifest destiny",
      "longdesc": ""
    },
    "points": 90,
    "requires": [
      {
        "upgradetype": "expansion",
        "val": 5000
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 1000
      }
    ]
  },
  {
    "name": "drone1",
    "l": {
      "description": "Spawn your first ripper",
      "label": "a good start",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "drone",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "drone2",
    "l": {
      "description": "Spawn $REQUIRED rippers",
      "label": "ripper swarm",
      "longdesc": "Rippers spawned by tervigons don't count."
    },
    "points": 20,
    "requires": [
      {
        "unittype": "drone",
        "val": 201
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "drone3",
    "l": {
      "description": "Spawn $REQUIRED rippers",
      "label": "\"exponential\" growth",
      "longdesc": "Rippers spawned by tervigons don't count."
    },
    "points": 30,
    "requires": [
      {
        "unittype": "drone",
        "val": 10000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "queen1",
    "l": {
      "description": "Spawn your first tervigon",
      "label": "mother of thousands",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "queen",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "queen2",
    "l": {
      "description": "Spawn $REQUIRED tervigons",
      "label": "is this the real life?",
      "longdesc": "Tervigons spawned by brood chambers don't count."
    },
    "points": 20,
    "requires": [
      {
        "unittype": "queen",
        "val": 1000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "queen3",
    "l": {
      "description": "Spawn $REQUIRED tervigons",
      "label": "don't stop me now",
      "longdesc": "Tervigons spawned by brood chambers don't count."
    },
    "points": 30,
    "requires": [
      {
        "unittype": "queen",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "nest1",
    "l": {
      "description": "Grow your first brood chamber",
      "label": "brood awakening",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "nest",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "queen",
        "val": 5
      }
    ]
  },
  {
    "name": "nest2",
    "l": {
      "description": "Grow $REQUIRED brood chambers",
      "label": "brood war",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "nest",
        "val": 10000
      }
    ],
    "visible": [
      {
        "unittype": "nest",
        "val": 1
      }
    ]
  },
  {
    "name": "nest3",
    "l": {
      "description": "Grow $REQUIRED brood chambers",
      "label": "final nesting place",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "nest",
        "val": 100000000
      }
    ],
    "visible": [
      {
        "unittype": "nest",
        "val": 1
      }
    ]
  },
  {
    "name": "greaterqueen1",
    "l": {
      "description": "Spawn your first norn queen",
      "label": "some are born great",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "greaterqueen",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "nest",
        "val": 5
      }
    ]
  },
  {
    "name": "greaterqueen2",
    "l": {
      "description": "Spawn $REQUIRED norn queens",
      "label": "norn again",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "greaterqueen",
        "val": 100000
      }
    ],
    "visible": [
      {
        "unittype": "greaterqueen",
        "val": 1
      }
    ]
  },
  {
    "name": "greaterqueen3",
    "l": {
      "description": "Spawn $REQUIRED norn queens",
      "label": "greater and greater",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "greaterqueen",
        "val": 10000000000
      }
    ],
    "visible": [
      {
        "unittype": "greaterqueen",
        "val": 1
      }
    ]
  },
  {
    "name": "hive1",
    "l": {
      "description": "Raise your first capillary tower",
      "label": "tap the planet",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "hive",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "greaterqueen",
        "val": 5
      }
    ]
  },
  {
    "name": "hive2",
    "l": {
      "description": "Raise $REQUIRED capillary towers",
      "label": "drink it dry",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "hive",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "hive",
        "val": 1
      }
    ]
  },
  {
    "name": "hive3",
    "l": {
      "description": "Raise $REQUIRED capillary towers",
      "label": "strip-mining",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "hive",
        "val": 1000000000000
      }
    ],
    "visible": [
      {
        "unittype": "hive",
        "val": 1
      }
    ]
  },
  {
    "name": "hivequeen1",
    "l": {
      "description": "Spawn your first dominatrix",
      "label": "dominance",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "hivequeen",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "hive",
        "val": 5
      }
    ]
  },
  {
    "name": "hivequeen2",
    "l": {
      "description": "Spawn $REQUIRED dominatrices",
      "label": "dominion",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "hivequeen",
        "val": 10000000
      }
    ],
    "visible": [
      {
        "unittype": "hivequeen",
        "val": 1
      }
    ]
  },
  {
    "name": "hivequeen3",
    "l": {
      "description": "Spawn $REQUIRED dominatrices",
      "label": "domination",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "hivequeen",
        "val": 100000000000000
      }
    ],
    "visible": [
      {
        "unittype": "hivequeen",
        "val": 1
      }
    ]
  },
  {
    "name": "empress1",
    "l": {
      "description": "Grow your first hive ship",
      "label": "set sail",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "empress",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "hivequeen",
        "val": 5
      }
    ]
  },
  {
    "name": "empress2",
    "l": {
      "description": "Grow $REQUIRED hive ships",
      "label": "armada",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "empress",
        "val": 100000000
      }
    ],
    "visible": [
      {
        "unittype": "empress",
        "val": 1
      }
    ]
  },
  {
    "name": "empress3",
    "l": {
      "description": "Grow $REQUIRED hive ships",
      "label": "hive fleet",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "empress",
        "val": 10000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "empress",
        "val": 1
      }
    ]
  },
  {
    "name": "prophet1",
    "l": {
      "description": "Grow your first neurothrope",
      "label": "1. collect larvae",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "prophet",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "empress",
        "val": 5
      }
    ]
  },
  {
    "name": "prophet2",
    "l": {
      "description": "Grow $REQUIRED neurothropes",
      "label": "2. ?",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "prophet",
        "val": 1000000000
      }
    ],
    "visible": [
      {
        "unittype": "prophet",
        "val": 1
      }
    ]
  },
  {
    "name": "prophet3",
    "l": {
      "description": "Grow $REQUIRED neurothropes",
      "label": "3. psychic",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "prophet",
        "val": 1000000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "prophet",
        "val": 1
      }
    ]
  },
  {
    "name": "goddess1",
    "l": {
      "description": "Grow your first zoanthrope",
      "label": "brain in a jar",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "goddess",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "prophet",
        "val": 5
      }
    ]
  },
  {
    "name": "goddess2",
    "l": {
      "description": "Grow $REQUIRED zoanthropes",
      "label": "hover brains",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "goddess",
        "val": 10000000000
      }
    ],
    "visible": [
      {
        "unittype": "goddess",
        "val": 1
      }
    ]
  },
  {
    "name": "goddess3",
    "l": {
      "description": "Grow $REQUIRED zoanthropes",
      "label": "warp lance",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "goddess",
        "val": 100000000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "goddess",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon1",
    "l": {
      "description": "Grow your first maleceptor",
      "label": "bad vibes",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "pantheon",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "goddess",
        "val": 5
      }
    ]
  },
  {
    "name": "pantheon2",
    "l": {
      "description": "Grow $REQUIRED maleceptors",
      "label": "ganglion",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "pantheon",
        "val": 100000000000
      }
    ],
    "visible": [
      {
        "unittype": "pantheon",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon3",
    "l": {
      "description": "Grow $REQUIRED maleceptors",
      "label": "mind over matter",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "pantheon",
        "val": 1e+22
      }
    ],
    "visible": [
      {
        "unittype": "pantheon",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon21",
    "l": {
      "description": "Grow your first psychic choir",
      "label": "first harmony",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "pantheon2",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "pantheon",
        "val": 5
      }
    ]
  },
  {
    "name": "pantheon22",
    "l": {
      "description": "Grow $REQUIRED psychic choirs",
      "label": "backpropagation",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "pantheon2",
        "val": 1000000000000
      }
    ],
    "visible": [
      {
        "unittype": "pantheon2",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon23",
    "l": {
      "description": "Grow $REQUIRED psychic choirs",
      "label": "in unison",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "pantheon2",
        "val": 1e+24
      }
    ],
    "visible": [
      {
        "unittype": "pantheon2",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon31",
    "l": {
      "description": "Grow your first shadow in the warp",
      "label": "lights out",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "pantheon3",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "pantheon2",
        "val": 5
      }
    ]
  },
  {
    "name": "pantheon32",
    "l": {
      "description": "Grow $REQUIRED shadows in the warp",
      "label": "astropathic silence",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "pantheon3",
        "val": 10000000000000
      }
    ],
    "visible": [
      {
        "unittype": "pantheon3",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon33",
    "l": {
      "description": "Grow $REQUIRED shadows in the warp",
      "label": "lord have mercy",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "pantheon3",
        "val": 1e+26
      }
    ],
    "visible": [
      {
        "unittype": "pantheon3",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon41",
    "l": {
      "description": "Grow your first hive consciousness",
      "label": "one of us",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "pantheon4",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "pantheon3",
        "val": 5
      }
    ]
  },
  {
    "name": "pantheon42",
    "l": {
      "description": "Grow $REQUIRED hive consciousnesses",
      "label": "groupthink",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "pantheon4",
        "val": 100000000000000
      }
    ],
    "visible": [
      {
        "unittype": "pantheon4",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon43",
    "l": {
      "description": "Grow $REQUIRED hive consciousnesses",
      "label": "swarm intelligence",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "pantheon4",
        "val": 1e+28
      }
    ],
    "visible": [
      {
        "unittype": "pantheon4",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon51",
    "l": {
      "description": "Grow your first gestalt",
      "label": "gestalt shift",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "pantheon5",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "pantheon4",
        "val": 5
      }
    ]
  },
  {
    "name": "pantheon52",
    "l": {
      "description": "Grow $REQUIRED gestalts",
      "label": "more than the sum",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "pantheon5",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "pantheon5",
        "val": 1
      }
    ]
  },
  {
    "name": "pantheon53",
    "l": {
      "description": "Grow $REQUIRED gestalts",
      "label": "cerebration time",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "pantheon5",
        "val": 1e+30
      }
    ],
    "visible": [
      {
        "unittype": "pantheon5",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind1",
    "l": {
      "description": "Grow your first hive mind",
      "label": "the hive mind wakes",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "overmind",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "pantheon5",
        "val": 5
      }
    ]
  },
  {
    "name": "overmind2",
    "l": {
      "description": "Grow $REQUIRED hive minds",
      "label": "great devourer",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "overmind",
        "val": 10000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "overmind",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind3",
    "l": {
      "description": "Grow $REQUIRED hive minds",
      "label": "the hunger",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "overmind",
        "val": 1e+32
      }
    ],
    "visible": [
      {
        "unittype": "overmind",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind2_1",
    "l": {
      "description": "Grow your first overmind II",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "overmind2",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "overmind",
        "val": 5
      }
    ]
  },
  {
    "name": "overmind2_2",
    "l": {
      "description": "Grow $REQUIRED overmind IIs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "overmind2",
        "val": 10000000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "overmind2",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind2_3",
    "l": {
      "description": "Grow $REQUIRED overmind IIs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "overmind2",
        "val": 1e+38
      }
    ],
    "visible": [
      {
        "unittype": "overmind2",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind3_1",
    "l": {
      "description": "Grow your first overmind III",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "overmind3",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "overmind2",
        "val": 5
      }
    ]
  },
  {
    "name": "overmind3_2",
    "l": {
      "description": "Grow $REQUIRED overmind IIIs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "overmind3",
        "val": 1e+22
      }
    ],
    "visible": [
      {
        "unittype": "overmind3",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind3_3",
    "l": {
      "description": "Grow $REQUIRED overmind IIIs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "overmind3",
        "val": 1e+44
      }
    ],
    "visible": [
      {
        "unittype": "overmind3",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind4_1",
    "l": {
      "description": "Grow your first overmind IV",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "overmind4",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "overmind3",
        "val": 5
      }
    ]
  },
  {
    "name": "overmind4_2",
    "l": {
      "description": "Grow $REQUIRED overmind IVs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "overmind4",
        "val": 1e+25
      }
    ],
    "visible": [
      {
        "unittype": "overmind4",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind4_3",
    "l": {
      "description": "Grow $REQUIRED overmind IVs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "overmind4",
        "val": 1e+50
      }
    ],
    "visible": [
      {
        "unittype": "overmind4",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind5_1",
    "l": {
      "description": "Grow your first overmind V",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "overmind5",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "overmind4",
        "val": 5
      }
    ]
  },
  {
    "name": "overmind5_2",
    "l": {
      "description": "Grow $REQUIRED overmind Vs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "overmind5",
        "val": 1e+28
      }
    ],
    "visible": [
      {
        "unittype": "overmind5",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind5_3",
    "l": {
      "description": "Grow $REQUIRED overmind Vs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "overmind5",
        "val": 1e+56
      }
    ],
    "visible": [
      {
        "unittype": "overmind5",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind6_1",
    "l": {
      "description": "Grow your first overmind VI",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "overmind6",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "overmind5",
        "val": 5
      }
    ]
  },
  {
    "name": "overmind6_2",
    "l": {
      "description": "Grow $REQUIRED overmind VIs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "overmind6",
        "val": 1e+31
      }
    ],
    "visible": [
      {
        "unittype": "overmind6",
        "val": 1
      }
    ]
  },
  {
    "name": "overmind6_3",
    "l": {
      "description": "Grow $REQUIRED overmind VIs",
      "label": "transcendent thought",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "overmind6",
        "val": 1e+62
      }
    ],
    "visible": [
      {
        "unittype": "overmind6",
        "val": 1
      }
    ]
  },
  {
    "name": "ascension1",
    "l": {
      "description": "Ascend once",
      "label": "betcha can't beat just one",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "ascension",
        "val": 1
      }
    ],
    "visible": [
      {
        "upgradetype": "expansion",
        "val": 40
      }
    ]
  },
  {
    "name": "ascension11",
    "l": {
      "description": "Ascend $REQUIRED times",
      "label": "third time's the charm",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "unittype": "ascension",
        "val": 3
      }
    ],
    "visible": [
      {
        "unittype": "ascension",
        "val": 1
      }
    ]
  },
  {
    "name": "ascension2",
    "l": {
      "description": "Ascend $REQUIRED times",
      "label": "interplanetary infestation",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "unittype": "ascension",
        "val": 5
      }
    ],
    "visible": [
      {
        "unittype": "ascension",
        "val": 1
      }
    ]
  },
  {
    "name": "ascension21",
    "l": {
      "description": "Ascend $REQUIRED times",
      "label": "reseterrific",
      "longdesc": ""
    },
    "points": 40,
    "requires": [
      {
        "unittype": "ascension",
        "val": 10
      }
    ],
    "visible": [
      {
        "unittype": "ascension",
        "val": 1
      }
    ]
  },
  {
    "name": "ascension3",
    "l": {
      "description": "Ascend $REQUIRED times",
      "label": "galactic appetite",
      "longdesc": ""
    },
    "points": 50,
    "requires": [
      {
        "unittype": "ascension",
        "val": 20
      }
    ],
    "visible": [
      {
        "unittype": "ascension",
        "val": 1
      }
    ]
  },
  {
    "name": "mutation1",
    "l": {
      "description": "Unlock your first mutation",
      "label": "cowabunga!",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "upgradetype": "mutatehidden",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "ascension",
        "val": 1
      }
    ]
  },
  {
    "name": "mutation2",
    "l": {
      "description": "Unlock $REQUIRED mutations",
      "label": "intelligent design",
      "longdesc": ""
    },
    "points": 20,
    "requires": [
      {
        "upgradetype": "mutatehidden",
        "val": 3
      }
    ],
    "visible": [
      {
        "upgradetype": "mutatehidden",
        "val": 1
      }
    ]
  },
  {
    "name": "mutation3",
    "l": {
      "description": "Unlock $REQUIRED mutations",
      "label": "unnatural selection",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "upgradetype": "mutatehidden",
        "val": 6
      }
    ],
    "visible": [
      {
        "upgradetype": "mutatehidden",
        "val": 1
      }
    ]
  },
  {
    "name": "mutation4",
    "l": {
      "description": "Unlock $REQUIRED mutations",
      "label": "a bath, ur",
      "longdesc": ""
    },
    "points": 40,
    "requires": [
      {
        "upgradetype": "mutatehidden",
        "val": 10
      }
    ],
    "visible": [
      {
        "upgradetype": "mutatehidden",
        "val": 1
      }
    ]
  },
  {
    "name": "swarmling1",
    "l": {
      "description": "Spawn $REQUIRED hormagaunts",
      "label": "rush",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "swarmling",
        "val": 6
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "swarmling2",
    "l": {
      "description": "Spawn $REQUIRED hormagaunts",
      "label": "metabolic boost",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "swarmling",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "swarmling3",
    "l": {
      "description": "Spawn $REQUIRED hormagaunts",
      "label": "adrenal glands",
      "longdesc": "Hormagaunts spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "swarmling",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "stinger1",
    "l": {
      "description": "Spawn $REQUIRED gargoyles",
      "label": "gargoyle watch",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "stinger",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "stinger2",
    "l": {
      "description": "Spawn $REQUIRED gargoyles",
      "label": "blot out the sun",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "stinger",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "stinger3",
    "l": {
      "description": "Spawn $REQUIRED gargoyles",
      "label": "flying circus",
      "longdesc": "Gargoyles spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "stinger",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "spider1",
    "l": {
      "description": "Spawn $REQUIRED lictors",
      "label": "hide and seek",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "spider",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "spider",
        "val": 1
      }
    ]
  },
  {
    "name": "spider2",
    "l": {
      "description": "Spawn $REQUIRED lictors",
      "label": "now you see me",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "spider",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "spider",
        "val": 1
      }
    ]
  },
  {
    "name": "spider3",
    "l": {
      "description": "Spawn $REQUIRED lictors",
      "label": "pheromone trail",
      "longdesc": "Lictors spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "spider",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "spider",
        "val": 100
      }
    ]
  },
  {
    "name": "mosquito1",
    "l": {
      "description": "Spawn $REQUIRED venomthropes",
      "label": "bad air",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "mosquito",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "mosquito",
        "val": 1
      }
    ]
  },
  {
    "name": "mosquito2",
    "l": {
      "description": "Spawn $REQUIRED venomthropes",
      "label": "spore cloud",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "mosquito",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "mosquito",
        "val": 1
      }
    ]
  },
  {
    "name": "mosquito3",
    "l": {
      "description": "Spawn $REQUIRED venomthropes",
      "label": "this achievement stinks",
      "longdesc": "Venomthropes spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "mosquito",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "mosquito",
        "val": 100
      }
    ]
  },
  {
    "name": "locust1",
    "l": {
      "description": "Spawn $REQUIRED genestealers",
      "label": "in the shadows",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "locust",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "locust",
        "val": 1
      }
    ]
  },
  {
    "name": "locust2",
    "l": {
      "description": "Spawn $REQUIRED genestealers",
      "label": "purestrain",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "locust",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "locust",
        "val": 1
      }
    ]
  },
  {
    "name": "locust3",
    "l": {
      "description": "Spawn $REQUIRED genestealers",
      "label": "game over, man",
      "longdesc": "Genestealers spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "locust",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "locust",
        "val": 100
      }
    ]
  },
  {
    "name": "roach1",
    "l": {
      "description": "Spawn $REQUIRED carnifexes",
      "label": "fex appeal",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "roach",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "roach",
        "val": 1
      }
    ]
  },
  {
    "name": "roach2",
    "l": {
      "description": "Spawn $REQUIRED carnifexes",
      "label": "screamer-killer",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "roach",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "roach",
        "val": 1
      }
    ]
  },
  {
    "name": "roach3",
    "l": {
      "description": "Spawn $REQUIRED carnifexes",
      "label": "unstoppable",
      "longdesc": "Carnifexes spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "roach",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "roach",
        "val": 100
      }
    ]
  },
  {
    "name": "giantspider1",
    "l": {
      "description": "Spawn $REQUIRED haruspexes",
      "label": "big appetite",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "giantspider",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "giantspider",
        "val": 1
      }
    ]
  },
  {
    "name": "giantspider2",
    "l": {
      "description": "Spawn $REQUIRED haruspexes",
      "label": "bottomless",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "giantspider",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "giantspider",
        "val": 1
      }
    ]
  },
  {
    "name": "giantspider3",
    "l": {
      "description": "Spawn $REQUIRED haruspexes",
      "label": "and I'm just sitting here",
      "longdesc": "Haruspexes spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "giantspider",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "giantspider",
        "val": 100
      }
    ]
  },
  {
    "name": "centipede1",
    "l": {
      "description": "Spawn $REQUIRED trygons",
      "label": "tunnel vision",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "centipede",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "centipede",
        "val": 1
      }
    ]
  },
  {
    "name": "centipede2",
    "l": {
      "description": "Spawn $REQUIRED trygons",
      "label": "underground",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "centipede",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "centipede",
        "val": 1
      }
    ]
  },
  {
    "name": "centipede3",
    "l": {
      "description": "Spawn $REQUIRED trygons",
      "label": "missile command",
      "longdesc": "Trygons spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "centipede",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "centipede",
        "val": 100
      }
    ]
  },
  {
    "name": "wasp1",
    "l": {
      "description": "Spawn $REQUIRED harpies",
      "label": "shriek",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "wasp",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "wasp",
        "val": 1
      }
    ]
  },
  {
    "name": "wasp2",
    "l": {
      "description": "Spawn $REQUIRED harpies",
      "label": "lightyear",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "wasp",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "wasp",
        "val": 1
      }
    ]
  },
  {
    "name": "wasp3",
    "l": {
      "description": "Spawn $REQUIRED harpies",
      "label": "kill",
      "longdesc": "Harpies spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "wasp",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "wasp",
        "val": 100
      }
    ]
  },
  {
    "name": "devourer1",
    "l": {
      "description": "Spawn $REQUIRED mawlocs",
      "label": "these things fly, right?",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "devourer",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "devourer",
        "val": 1
      }
    ]
  },
  {
    "name": "devourer2",
    "l": {
      "description": "Spawn $REQUIRED mawlocs",
      "label": "or do they burrow?",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "devourer",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "devourer",
        "val": 1
      }
    ]
  },
  {
    "name": "devourer3",
    "l": {
      "description": "Spawn $REQUIRED mawlocs",
      "label": "terror from the deep",
      "longdesc": "Mawlocs spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "devourer",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "devourer",
        "val": 100
      }
    ]
  },
  {
    "name": "goon1",
    "l": {
      "description": "Spawn $REQUIRED hive tyrants",
      "label": "tyranny",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "goon",
        "val": 100
      }
    ],
    "visible": [
      {
        "unittype": "goon",
        "val": 1
      }
    ]
  },
  {
    "name": "goon2",
    "l": {
      "description": "Spawn $REQUIRED hive tyrants",
      "label": "wings of the swarm",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "unittype": "goon",
        "val": 1000000
      }
    ],
    "visible": [
      {
        "unittype": "goon",
        "val": 1
      }
    ]
  },
  {
    "name": "goon3",
    "l": {
      "description": "Spawn $REQUIRED hive tyrants",
      "label": "swarmlord",
      "longdesc": "Hive tyrants spawned by psychic powers don't count."
    },
    "points": 10,
    "requires": [
      {
        "unittype": "goon",
        "val": 1000000000000000
      }
    ],
    "visible": [
      {
        "unittype": "goon",
        "val": 100
      }
    ]
  },
  {
    "name": "nexus1",
    "l": {
      "description": "Grow $REQUIRED synapse nodes",
      "label": "phenomenal cosmic power",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "upgradetype": "nexus1",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 33333333333
      }
    ]
  },
  {
    "name": "nexus2",
    "l": {
      "description": "Grow 5 synapse nodes",
      "label": "power overwhelming",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "upgradetype": "nexus5",
        "val": 1
      }
    ],
    "visible": [
      {
        "unittype": "nexus",
        "val": 1
      }
    ]
  },
  {
    "name": "changelog",
    "l": {
      "description": "Find the Patch Notes",
      "label": "patchy knowledge",
      "longdesc": "Don't take any books, please."
    },
    "points": 10,
    "requires": [
      {
        "event": "changelog",
        "val": ""
      }
    ],
    "visible": [
      {
        "unittype": "meat",
        "val": 0
      }
    ]
  },
  {
    "name": "import",
    "l": {
      "description": "Import your saved game",
      "label": "portable swarm",
      "longdesc": ""
    },
    "points": 10,
    "requires": [
      {
        "event": "import",
        "val": "{\"success\":true}"
      }
    ],
    "visible": []
  },
  {
    "name": "clickme",
    "l": {
      "description": "Click this achievement's slot",
      "label": "since you asked nicely",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "event": "achieveclick",
        "val": "{\"name\":\"clickme\"}"
      }
    ],
    "visible": []
  },
  {
    "name": "konami",
    "l": {
      "description": "Enter the Konami Code",
      "label": "l33t h4x",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "event": "konami",
        "val": ""
      }
    ],
    "visible": []
  },
  {
    "name": "debug",
    "l": {
      "description": "Find the debug page",
      "label": "even de bugs have bugs",
      "longdesc": ""
    },
    "points": 30,
    "requires": [
      {
        "event": "debugPage",
        "val": ""
      }
    ],
    "visible": []
  },
  {
    "name": "publictest1",
    "l": {
      "description": "Help test Swarm Simulator v1.0.",
      "label": "public test v1.0",
      "longdesc": "Thank you for your help!"
    },
    "points": 0,
    "requires": [
      {
        "event": "achieve-publictest1",
        "val": ""
      }
    ],
    "visible": []
  },
  {
    "name": "therightquestion",
    "l": {
      "description": "Ask the right question",
      "label": "signs point to yes",
      "longdesc": "The secret's out."
    },
    "points": 0,
    "requires": [
      {
        "event": "therightquestion",
        "val": ""
      }
    ],
    "visible": [
      {
        "unittype": "ascension",
        "val": 20
      }
    ]
  }
];
export default list;
