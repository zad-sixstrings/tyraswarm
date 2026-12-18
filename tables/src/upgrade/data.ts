import * as C from "./codec";

const list: C.Upgrade[] = [
  {
    "name": "hatchery",
    "l": {
      "description": "-",
      "label": "hatchery",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "invisiblehatchery",
    "cost": [
      {
        "unittype": "meat",
        "val": 300,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "invisiblehatchery",
        "stat": "base",
        "val": 1
      },
      {
        "type": "addUnitRand",
        "unittype": "premutagen",
        "val": 1.2544
      },
      {
        "type": "addUnitTimed",
        "unittype": "crystal",
        "val": 500,
        "unittype2": "energy",
        "val2": 1800
      }
    ]
  },
  {
    "name": "expansion",
    "l": {
      "description": "-",
      "label": "expansion",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "invisiblehatchery",
    "cost": [
      {
        "unittype": "territory",
        "val": 10,
        "factor": 2.45
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "invisiblehatchery",
        "stat": "prod",
        "val": 1.1
      },
      {
        "type": "addUnitRand",
        "unittype": "premutagen",
        "val": 1.12
      },
      {
        "type": "addUnitTimed",
        "unittype": "crystal",
        "val": 500,
        "unittype2": "energy",
        "val2": 1800
      }
    ]
  },
  {
    "name": "achievementbonus",
    "l": {
      "description": "-",
      "label": "accomplished ancestry",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "invisiblehatchery",
    "requires": [
      {
        "unittype": "meat",
        "val": 50000
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 5000000,
        "factor": 10000
      },
      {
        "unittype": "territory",
        "val": 500,
        "factor": 10000
      }
    ],
    "effect": [
      {
        "type": "multStatPerAchievementPoint",
        "unittype": "larva",
        "stat": "prod",
        "val": 0.001
      }
    ],
    "maxlevel": 5
  },
  {
    "name": "cocooning",
    "l": {
      "description": "Allows your larvae to encase themselves within cocoons. Cocooned larvae cannot morph into other organisms, and can still be cloned by Clone Larvae. You may cocoon and uncocoon your larvae whenever you wish.",
      "label": "cocooning",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "invisiblehatchery",
    "requires": [
      {
        "unittype": "nexus",
        "val": 4
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3.33333e+21,
        "factor": 0
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "droneprod",
    "l": {
      "description": "Rippers harvest more biomass.",
      "label": "faster rippers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "drone",
    "requires": [
      {
        "unittype": "drone",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "drone",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "drone",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "queenprod",
    "l": {
      "description": "Tervigons produce more rippers.",
      "label": "faster tervigons",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "queen",
    "requires": [
      {
        "unittype": "queen",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "queen",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "queen",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "nestprod",
    "l": {
      "description": "Brood chambers produce more tervigons.",
      "label": "faster brood chambers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "nest",
    "requires": [
      {
        "unittype": "nest",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "nest",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "nest",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "greaterqueenprod",
    "l": {
      "description": "Norn queens produce more brood chambers.",
      "label": "faster norn queens",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "greaterqueen",
    "requires": [
      {
        "unittype": "greaterqueen",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "greaterqueen",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "greaterqueen",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "hiveprod",
    "l": {
      "description": "Capillary towers produce more norn queens.",
      "label": "faster capillary towers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "hive",
    "requires": [
      {
        "unittype": "hive",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "hive",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "hive",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "hivequeenprod",
    "l": {
      "description": "Dominatrices produce more capillary towers.",
      "label": "faster dominatrices",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "hivequeen",
    "requires": [
      {
        "unittype": "hivequeen",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "hivequeen",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "hivequeen",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "empressprod",
    "l": {
      "description": "Hive ships produce more dominatrices.",
      "label": "faster hive ships",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "empress",
    "requires": [
      {
        "unittype": "empress",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "empress",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "empress",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "prophetprod",
    "l": {
      "description": "Neurothropes produce more hive ships.",
      "label": "faster neurothropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "prophet",
    "requires": [
      {
        "unittype": "prophet",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "prophet",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "prophet",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "goddessprod",
    "l": {
      "description": "Zoanthropes produce more neurothropes.",
      "label": "faster zoanthropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "goddess",
    "requires": [
      {
        "unittype": "goddess",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "goddess",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "goddess",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheonprod",
    "l": {
      "description": "Maleceptors produce more zoanthropes.",
      "label": "faster maleceptors",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon",
    "requires": [
      {
        "unittype": "pantheon",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "pantheon",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon2prod",
    "l": {
      "description": "Psychic choirs produce more maleceptors.",
      "label": "faster psychic choirs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon2",
    "requires": [
      {
        "unittype": "pantheon2",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "pantheon2",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon2",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon3prod",
    "l": {
      "description": "Shadows in the warp produce more psychic choirs.",
      "label": "faster shadows in the warp",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon3",
    "requires": [
      {
        "unittype": "pantheon3",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "pantheon3",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon3",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon4prod",
    "l": {
      "description": "Hive consciousnesses produce more shadows in the warp.",
      "label": "faster hive consciousnesses",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon4",
    "requires": [
      {
        "unittype": "pantheon4",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "pantheon4",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon4",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon5prod",
    "l": {
      "description": "Gestalts produce more hive consciousnesses.",
      "label": "faster gestalts",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon5",
    "requires": [
      {
        "unittype": "pantheon5",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "pantheon5",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon5",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "overmindprod",
    "l": {
      "description": "Hive minds produce more gestalts.",
      "label": "faster hive minds",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind",
    "requires": [
      {
        "unittype": "overmind",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "overmind",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind2prod",
    "l": {
      "description": "Hive mind IIs produce more hive minds.",
      "label": "faster hive mind IIs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind2",
    "requires": [
      {
        "unittype": "overmind2",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "overmind2",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind2",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind3prod",
    "l": {
      "description": "Hive mind IIIs produce more hive mind IIs.",
      "label": "faster hive mind IIIs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind3",
    "requires": [
      {
        "unittype": "overmind3",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "overmind3",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind3",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind4prod",
    "l": {
      "description": "Hive mind IVs produce more hive mind IIIs.",
      "label": "faster hive mind IVs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind4",
    "requires": [
      {
        "unittype": "overmind4",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "overmind4",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind4",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind5prod",
    "l": {
      "description": "Hive mind Vs produce more hive mind IVs.",
      "label": "faster hive mind Vs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind5",
    "requires": [
      {
        "unittype": "overmind5",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "overmind5",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind5",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind6prod",
    "l": {
      "description": "Hive mind VIs produce more hive mind Vs.",
      "label": "faster hive mind VIs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind6",
    "requires": [
      {
        "unittype": "overmind6",
        "val": 67
      }
    ],
    "cost": [
      {
        "unittype": "overmind6",
        "val": 66,
        "factor": 666
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind6",
        "stat": "prod",
        "val": 2
      }
    ]
  },
  {
    "name": "dronetwin",
    "l": {
      "description": "Multiple rippers are spawned from each larva. (This does not affect tervigon production.)",
      "label": "twin rippers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "drone",
    "requires": [
      {
        "unittype": "queen",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "queen",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "drone",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "queentwin",
    "l": {
      "description": "Multiple tervigons are spawned from each larva. (This does not affect brood chamber production.)",
      "label": "twin tervigons",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "queen",
    "requires": [
      {
        "unittype": "nest",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "nest",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "queen",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "nesttwin",
    "l": {
      "description": "Multiple brood chambers are grown from each larva. (This does not affect norn queen production.)",
      "label": "twin brood chambers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "nest",
    "requires": [
      {
        "unittype": "greaterqueen",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "greaterqueen",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "nest",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "greaterqueentwin",
    "l": {
      "description": "Multiple norn queens are spawned from each larva. (This does not affect capillary tower production.)",
      "label": "twin norn queens",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "greaterqueen",
    "requires": [
      {
        "unittype": "hive",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "hive",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "greaterqueen",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "hivetwin",
    "l": {
      "description": "Multiple capillary towers are grown from each larva. (This does not affect dominatrix production.)",
      "label": "twin capillary towers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "hive",
    "requires": [
      {
        "unittype": "hivequeen",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "hivequeen",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "hive",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "hivequeentwin",
    "l": {
      "description": "Multiple dominatrices are spawned from each larva. (This does not affect hive ship production.)",
      "label": "twin dominatrices",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "hivequeen",
    "requires": [
      {
        "unittype": "empress",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "empress",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "hivequeen",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "empresstwin",
    "l": {
      "description": "Multiple hive ships are grown from each larva. (This does not affect neurothrope production.)",
      "label": "twin hive ships",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "empress",
    "requires": [
      {
        "unittype": "prophet",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "prophet",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "empress",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "prophettwin",
    "l": {
      "description": "Multiple neurothropes are grown from each larva. (This does not affect zoanthrope production.)",
      "label": "twin neurothropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "prophet",
    "requires": [
      {
        "unittype": "goddess",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "goddess",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "prophet",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "goddesstwin",
    "l": {
      "description": "Multiple zoanthropes are grown from each larva. (This does not affect maleceptor production.)",
      "label": "twin zoanthropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "goddess",
    "requires": [
      {
        "unittype": "pantheon",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "pantheon",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "goddess",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheontwin",
    "l": {
      "description": "Multiple maleceptors are grown from each larva. (This does not affect psychic choir production.)",
      "label": "twin maleceptors",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon",
    "requires": [
      {
        "unittype": "pantheon2",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "pantheon2",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon2twin",
    "l": {
      "description": "Multiple psychic choirs are grown from each larva. (This does not affect shadow in the warp production.)",
      "label": "twin psychic choirs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon2",
    "requires": [
      {
        "unittype": "pantheon3",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "pantheon3",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon2",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon3twin",
    "l": {
      "description": "Multiple shadows in the warp are grown from each larva. (This does not affect hive consciousness production.)",
      "label": "twin shadows in the warp",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon3",
    "requires": [
      {
        "unittype": "pantheon4",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "pantheon4",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon3",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon4twin",
    "l": {
      "description": "Multiple hive consciousnesses are grown from each larva. (This does not affect gestalt production.)",
      "label": "twin hive consciousnesses",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon4",
    "requires": [
      {
        "unittype": "pantheon5",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "pantheon5",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon4",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "pantheon5twin",
    "l": {
      "description": "Multiple gestalts are grown from each larva. (This does not affect hive mind production.)",
      "label": "twin gestalts",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "pantheon5",
    "requires": [
      {
        "unittype": "overmind",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "overmind",
        "val": 1,
        "factor": 10
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "pantheon5",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "overmindtwin",
    "l": {
      "description": "Multiple hive minds are grown from each larva. (This does not affect hive mind II production.)",
      "label": "twin hive minds",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind",
    "requires": [
      {
        "unittype": "overmind2",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "overmind2",
        "val": 1,
        "factor": 12
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind2twin",
    "l": {
      "description": "Multiple hive mind IIs are grown from each larva. (This does not affect hive mind III production.)",
      "label": "twin hive mind IIs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind2",
    "requires": [
      {
        "unittype": "overmind3",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "overmind3",
        "val": 1,
        "factor": 14
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind2",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind3twin",
    "l": {
      "description": "Multiple hive mind IIIs are grown from each larva. (This does not affect hive mind IV production.)",
      "label": "twin hive mind IIIs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind3",
    "requires": [
      {
        "unittype": "overmind4",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "overmind4",
        "val": 1,
        "factor": 16
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind3",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind4twin",
    "l": {
      "description": "Multiple hive mind IVs are grown from each larva. (This does not affect hive mind V production.)",
      "label": "twin hive mind IVs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind4",
    "requires": [
      {
        "unittype": "overmind5",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "overmind5",
        "val": 1,
        "factor": 18
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind4",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind5twin",
    "l": {
      "description": "Multiple hive mind Vs are grown from each larva. (This does not affect hive mind VI production.)",
      "label": "twin hive mind Vs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind5",
    "requires": [
      {
        "unittype": "overmind6",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "overmind6",
        "val": 1,
        "factor": 20
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "overmind5",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "overmind6twin",
    "l": {
      "description": "Multiple hive mind VIs are grown from each larva.",
      "label": "twin hive mind VIs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "overmind6",
    "requires": [
      {
        "unittype": "invisiblehatchery",
        "val": 2
      }
    ]
  },
  {
    "name": "swarmlingtwin",
    "l": {
      "description": "Multiple hormagaunts are spawned from each larva.",
      "label": "twin hormagaunts",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "swarmling",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "swarmling",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "stingertwin",
    "l": {
      "description": "Multiple gargoyles are spawned from each larva.",
      "label": "twin gargoyles",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "stinger",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "stinger",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "spidertwin",
    "l": {
      "description": "Multiple lictors are spawned from each larva.",
      "label": "twin lictors",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "spider",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "spider",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "mosquitotwin",
    "l": {
      "description": "Multiple venomthropes are spawned from each larva.",
      "label": "twin venomthropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mosquito",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "mosquito",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "locusttwin",
    "l": {
      "description": "Multiple genestealers are spawned from each larva.",
      "label": "twin genestealers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "locust",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "locust",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "roachtwin",
    "l": {
      "description": "Multiple carnifexes are spawned from each larva.",
      "label": "twin carnifexes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "roach",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "roach",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "giantspidertwin",
    "l": {
      "description": "Multiple haruspexes are spawned from each larva.",
      "label": "twin haruspexes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "giantspider",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "giantspider",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "centipedetwin",
    "l": {
      "description": "Multiple trygons are spawned from each larva.",
      "label": "twin trygons",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "centipede",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "centipede",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "wasptwin",
    "l": {
      "description": "Multiple harpies are spawned from each larva.",
      "label": "twin harpies",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "wasp",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "wasp",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "devourertwin",
    "l": {
      "description": "Multiple mawlocs are spawned from each larva.",
      "label": "twin mawlocs",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "devourer",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "devourer",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "goontwin",
    "l": {
      "description": "Multiple hive tyrants are spawned from each larva.",
      "label": "twin hive tyrants",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "goon",
    "cost": [
      {
        "unittype": "meat",
        "val": 100,
        "factor": 500
      },
      {
        "unittype": "larva",
        "val": 1,
        "factor": 50
      }
    ],
    "effect": [
      {
        "type": "multStat",
        "unittype": "goon",
        "stat": "twin",
        "val": 2
      }
    ]
  },
  {
    "name": "swarmlingempower",
    "l": {
      "description": "-",
      "label": "empower hormagaunts",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "swarmling",
    "requires": [
      {
        "unittype": "meat",
        "val": 2.5538e+29
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 1.14921e+32,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "swarmling",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "swarmling",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "swarmling",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "swarmling"
      }
    ]
  },
  {
    "name": "stingerempower",
    "l": {
      "description": "-",
      "label": "empower gargoyles",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "stinger",
    "requires": [
      {
        "unittype": "meat",
        "val": 1.14921e+32
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 5.17144e+34,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "stinger",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "stinger",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "stinger",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "stinger"
      }
    ]
  },
  {
    "name": "spiderempower",
    "l": {
      "description": "-",
      "label": "empower lictors",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "spider",
    "requires": [
      {
        "unittype": "meat",
        "val": 5.17144e+34
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 2.32715e+37,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "spider",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "spider",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "spider",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "spider"
      }
    ]
  },
  {
    "name": "mosquitoempower",
    "l": {
      "description": "-",
      "label": "empower venomthropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mosquito",
    "requires": [
      {
        "unittype": "meat",
        "val": 2.32715e+37
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 1.04722e+40,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "mosquito",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "mosquito",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "mosquito",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "mosquito"
      }
    ]
  },
  {
    "name": "locustempower",
    "l": {
      "description": "-",
      "label": "empower genestealers",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "locust",
    "requires": [
      {
        "unittype": "meat",
        "val": 1.04722e+40
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 4.71247e+42,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "locust",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "locust",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "locust",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "locust"
      }
    ]
  },
  {
    "name": "roachempower",
    "l": {
      "description": "-",
      "label": "empower carnifexes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "roach",
    "requires": [
      {
        "unittype": "meat",
        "val": 4.71247e+42
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 2.12061e+45,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "roach",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "roach",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "roach",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "roach"
      }
    ]
  },
  {
    "name": "giantspiderempower",
    "l": {
      "description": "-",
      "label": "empower haruspexes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "giantspider",
    "requires": [
      {
        "unittype": "meat",
        "val": 2.12061e+45
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 9.54276e+47,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "giantspider",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "giantspider",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "giantspider",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "giantspider"
      }
    ]
  },
  {
    "name": "centipedeempower",
    "l": {
      "description": "-",
      "label": "empower trygons",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "centipede",
    "requires": [
      {
        "unittype": "meat",
        "val": 9.54276e+47
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 4.29424e+50,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "centipede",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "centipede",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "centipede",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "centipede"
      }
    ]
  },
  {
    "name": "waspempower",
    "l": {
      "description": "-",
      "label": "empower harpies",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "wasp",
    "requires": [
      {
        "unittype": "meat",
        "val": 4.29424e+50
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 1.93241e+53,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "wasp",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "wasp",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "wasp",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "wasp"
      }
    ]
  },
  {
    "name": "devourerempower",
    "l": {
      "description": "-",
      "label": "empower mawlocs",
      "lol": "hey, that rhymes"
    },
    "class": "upgrade",
    "unittype": "devourer",
    "requires": [
      {
        "unittype": "meat",
        "val": 1.93241e+53
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 8.69584e+55,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "devourer",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "devourer",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "devourer",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "devourer"
      }
    ]
  },
  {
    "name": "goonempower",
    "l": {
      "description": "-",
      "label": "empower hive tyrants",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "goon",
    "requires": [
      {
        "unittype": "meat",
        "val": 8.69584e+55
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3.91313e+58,
        "factor": 1.53228e+29
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "goon",
        "val": 0
      },
      {
        "type": "multStat",
        "unittype": "goon",
        "stat": "prod",
        "val": 1532280000000000000
      },
      {
        "type": "multStat",
        "unittype": "goon",
        "stat": "cost.meat",
        "val": 1.53228e+29
      },
      {
        "type": "suffix",
        "unittype": "goon"
      }
    ]
  },
  {
    "name": "nexus1",
    "l": {
      "description": "Grow your first synapse node, which generates energy and allows you to unleash basic psychic powers.",
      "label": "grow synapse node",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "meat",
    "requires": [
      {
        "unittype": "meat",
        "val": 333333333333
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3333333333333,
        "factor": 0
      }
    ],
    "effect": [
      {
        "type": "addUnit",
        "unittype": "nexus",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "energy",
        "val": 2000
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "nexus2",
    "l": {
      "description": "Grow your second synapse node, which generates more energy and unlocks several more psychic powers.",
      "label": "grow synapse node",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "nexus",
    "requires": [
      {
        "unittype": "meat",
        "val": 0
      },
      {
        "unittype": "nexus",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3333330000000000,
        "factor": 0
      },
      {
        "unittype": "energy",
        "val": 625,
        "factor": 0
      }
    ],
    "effect": [
      {
        "type": "addUnit",
        "unittype": "nexus",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "energy",
        "val": 4000
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "nexus3",
    "l": {
      "description": "Grow your third synapse node, generating even more energy and unlocking more advanced powers.",
      "label": "grow synapse node",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "nexus",
    "requires": [
      {
        "unittype": "meat",
        "val": 0
      },
      {
        "unittype": "nexus",
        "val": 2
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3333330000000000000,
        "factor": 0
      },
      {
        "unittype": "energy",
        "val": 2500,
        "factor": 0
      },
      {
        "unittype": "larva",
        "val": 3333333,
        "factor": 0
      }
    ],
    "effect": [
      {
        "type": "addUnit",
        "unittype": "nexus",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "energy",
        "val": 6000
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "nexus4",
    "l": {
      "description": "Grow your fourth synapse node, generating even more energy and unlocking some of the most advanced powers available to your hive fleet.",
      "label": "grow synapse node",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "nexus",
    "requires": [
      {
        "unittype": "meat",
        "val": 0
      },
      {
        "unittype": "nexus",
        "val": 3
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3.33333e+21,
        "factor": 0
      },
      {
        "unittype": "energy",
        "val": 10000,
        "factor": 0
      },
      {
        "unittype": "larva",
        "val": 33333330,
        "factor": 0
      }
    ],
    "effect": [
      {
        "type": "addUnit",
        "unittype": "nexus",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "energy",
        "val": 8000
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "nexus5",
    "l": {
      "description": "Grow your fifth and final synapse node. All psychic powers are unlocked. Your synapse creatures cannot channel energy from more than five nodes; this is the limit of their power.",
      "label": "grow synapse node",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "nexus",
    "requires": [
      {
        "unittype": "meat",
        "val": 0
      },
      {
        "unittype": "nexus",
        "val": 4
      }
    ],
    "cost": [
      {
        "unittype": "meat",
        "val": 3.33333e+24,
        "factor": 0
      },
      {
        "unittype": "energy",
        "val": 36000,
        "factor": 0
      },
      {
        "unittype": "larva",
        "val": 3333333000,
        "factor": 0
      }
    ],
    "effect": [
      {
        "type": "addUnit",
        "unittype": "nexus",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "energy",
        "val": 10000
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "larvarush",
    "l": {
      "description": "-",
      "label": "larva rush",
      "lol": ""
    },
    "class": "ability",
    "unittype": "energy",
    "requires": [
      {
        "unittype": "nexus",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "energy",
        "val": 1600,
        "factor": 1
      }
    ],
    "effect": [
      {
        "type": "addUnitByVelocity",
        "unittype": "larva",
        "val": 2400
      },
      {
        "type": "addUnit",
        "unittype": "larva",
        "val": 100000
      }
    ]
  },
  {
    "name": "swarmwarp",
    "l": {
      "description": "-",
      "label": "swarmwarp",
      "lol": ""
    },
    "class": "ability",
    "unittype": "energy",
    "requires": [
      {
        "unittype": "nexus",
        "val": 1
      }
    ],
    "cost": [
      {
        "unittype": "energy",
        "val": 2000,
        "factor": 1
      }
    ],
    "effect": [
      {
        "type": "skipTime",
        "unittype": "",
        "val": 900
      },
      {
        "type": "addUnitByVelocity",
        "unittype": "energy",
        "val": -900
      }
    ]
  },
  {
    "name": "meatrush",
    "l": {
      "description": "-",
      "label": "biomass rush",
      "lol": ""
    },
    "class": "ability",
    "unittype": "energy",
    "requires": [
      {
        "unittype": "nexus",
        "val": 2
      }
    ],
    "cost": [
      {
        "unittype": "energy",
        "val": 1600,
        "factor": 1
      }
    ],
    "effect": [
      {
        "type": "addUnitByVelocity",
        "unittype": "meat",
        "val": 7200
      },
      {
        "type": "addUnit",
        "unittype": "meat",
        "val": 100000000000
      }
    ]
  },
  {
    "name": "territoryrush",
    "l": {
      "description": "-",
      "label": "territory rush",
      "lol": ""
    },
    "class": "ability",
    "unittype": "energy",
    "requires": [
      {
        "unittype": "nexus",
        "val": 3
      }
    ],
    "cost": [
      {
        "unittype": "energy",
        "val": 1600,
        "factor": 1
      }
    ],
    "effect": [
      {
        "type": "addUnitByVelocity",
        "unittype": "territory",
        "val": 7200
      },
      {
        "type": "addUnit",
        "unittype": "territory",
        "val": 1000000000
      }
    ]
  },
  {
    "name": "clonelarvae",
    "l": {
      "description": "-",
      "label": "clone larvae",
      "lol": ""
    },
    "class": "ability",
    "unittype": "energy",
    "requires": [
      {
        "unittype": "nexus",
        "val": 4
      }
    ],
    "cost": [
      {
        "unittype": "energy",
        "val": 12000,
        "factor": 1
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "larva",
        "val": 2,
        "unittype2": "cocoon",
        "val2": 100000
      }
    ]
  },
  {
    "name": "mutatehidden",
    "l": {
      "description": "",
      "label": "hidden mutation cost tracker",
      "lol": ""
    },
    "class": "ability",
    "unittype": "ascension",
    "requires": [
      {
        "unittype": "invisiblehatchery",
        "val": 2
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ]
  },
  {
    "name": "mutatehatchery",
    "l": {
      "description": "",
      "label": "mutate hatcheries",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutanthatchery",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutatebat",
    "l": {
      "description": "",
      "label": "mutate malanthropes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantbat",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutateclone",
    "l": {
      "description": "",
      "label": "mutate clones",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantclone",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutateswarmwarp",
    "l": {
      "description": "",
      "label": "mutate swarmwarps",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantswarmwarp",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutaterush",
    "l": {
      "description": "",
      "label": "mutate rushes",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantrush",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutateeach",
    "l": {
      "description": "",
      "label": "meta-mutation",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutanteach",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutatefreq",
    "l": {
      "description": "",
      "label": "mutate frequency",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantfreq",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutatenexus",
    "l": {
      "description": "",
      "label": "mutate psychneuein",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantnexus",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutatearmy",
    "l": {
      "description": "",
      "label": "mutate territory",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantarmy",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "mutatemeat",
    "l": {
      "description": "",
      "label": "mutate biomass",
      "lol": ""
    },
    "class": "upgrade",
    "unittype": "mutagen",
    "requires": [
      {
        "unittype": "ascension",
        "val": 0
      }
    ],
    "cost": [
      {
        "unittype": "mutagen",
        "val": 1,
        "factor": 15625
      }
    ],
    "effect": [
      {
        "type": "addStat",
        "unittype": "mutagen",
        "stat": "upgradecost",
        "val": 1
      },
      {
        "type": "addUpgrade",
        "unittype": "",
        "upgradetype": "mutatehidden",
        "val": 1
      },
      {
        "type": "addUnit",
        "unittype": "mutantmeat",
        "val": 1
      }
    ],
    "maxlevel": 1
  },
  {
    "name": "clonearmy",
    "l": {
      "description": "-",
      "label": "ymgarl replication",
      "lol": ""
    },
    "class": "ability",
    "unittype": "energy",
    "requires": [
      {
        "unittype": "nexus",
        "val": 5
      }
    ],
    "cost": [
      {
        "unittype": "energy",
        "val": 2500,
        "factor": 1
      }
    ],
    "effect": [
      {
        "type": "compoundUnit",
        "unittype": "swarmling",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "stinger",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "spider",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "mosquito",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "locust",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "roach",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "giantspider",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "centipede",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "wasp",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "devourer",
        "val": 2
      },
      {
        "type": "compoundUnit",
        "unittype": "goon",
        "val": 2
      }
    ]
  }
];
export default list;
