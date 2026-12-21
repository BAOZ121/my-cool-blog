'use strict';

const stations = [
  {
    "name": "Steel",
    "title": "Steel preparation",
    "en": "AUTOMOTIVE STEEL",
    "links": [
      [
        "Cleveland-Cliffs · New Carlisle steelworks",
        "https://www.clevelandcliffs.com/operations/steelmaking/newcarlisle"
      ],
      [
        "Steelworks location",
        "https://www.google.com/maps/search/?api=1&query=Cleveland-Cliffs+New+Carlisle+Indiana"
      ]
    ]
  },
  {
    "name": "Stamping",
    "title": "Stamping",
    "en": "STAMPING",
    "links": [
      [
        "Toyota · Stamping",
        "https://global.toyota/en/company/plant-tours/stamping/"
      ],
      [
        "Toyota Kentucky virtual tour",
        "https://tour.toyota.com/Kentucky"
      ],
      [
        "Kentucky plant map, page 9",
        "https://apps.legislature.ky.gov/CommitteeDocuments/354/21049/26Jul2022%20-%20KY%20Chamber%20of%20Commerce%20-%20Business%20Led%20Solutions%20Presentation.pdf#page=9"
      ],
      [
        "Plant location",
        "https://www.google.com/maps/search/?api=1&query=Toyota+Motor+Manufacturing+Kentucky+1001+Cherry+Blossom+Way+Georgetown"
      ]
    ]
  },
  {
    "name": "Welding",
    "title": "Body welding",
    "en": "BODY WELD",
    "links": [
      [
        "Toyota Kentucky · Welding robots",
        "https://pressroom.toyota.com/driven-by-people-powering-the-future/"
      ],
      [
        "Kentucky plant map, page 9",
        "https://apps.legislature.ky.gov/CommitteeDocuments/354/21049/26Jul2022%20-%20KY%20Chamber%20of%20Commerce%20-%20Business%20Led%20Solutions%20Presentation.pdf#page=9"
      ],
      [
        "Toyota · Welding",
        "https://global.toyota/en/company/plant-tours/welding/"
      ],
      [
        "Plant location",
        "https://www.google.com/maps/search/?api=1&query=Toyota+Motor+Manufacturing+Kentucky+1001+Cherry+Blossom+Way+Georgetown"
      ]
    ]
  },
  {
    "name": "Painting",
    "title": "Paint shop",
    "en": "PAINT SHOP",
    "links": [
      [
        "U.S. Department of Energy · Paint shop ventilation",
        "https://betterbuildingssolutioncenter.energy.gov/sites/default/files/2026-05/Summit26-Posters-Plant-PROJECT-Toyota-R2.pdf"
      ],
      [
        "Toyota Kentucky · New paint facility",
        "https://pressroom.toyota.com/toyota-kentucky-begins-assembly-of-all-new-rav4-hybrid-breaks-ground-on-advanced-paint-facility/"
      ],
      [
        "Toyota · Painting",
        "https://global.toyota/en/company/plant-tours/painting/"
      ],
      [
        "Plant location",
        "https://www.google.com/maps/search/?api=1&query=Toyota+Motor+Manufacturing+Kentucky+1001+Cherry+Blossom+Way+Georgetown"
      ]
    ]
  },
  {
    "name": "Assembly",
    "title": "Final assembly",
    "en": "FINAL ASSEMBLY",
    "links": [
      [
        "Toyota Kentucky · Assembly line photos",
        "https://pressroom.toyota.com/album/2017-toyota-motor-manufacturing-kentucky-tmmk/"
      ],
      [
        "Camry production launch",
        "https://pressroom.toyota.com/building-on-greatness-redesigned-toyota-camry-goes-all-hybrid-at-kentucky-plant/"
      ],
      [
        "Plant location",
        "https://www.google.com/maps/search/?api=1&query=Toyota+Motor+Manufacturing+Kentucky+1001+Cherry+Blossom+Way+Georgetown"
      ]
    ]
  },
  {
    "name": "Inspection",
    "title": "Inspection",
    "en": "QUALITY CHECK",
    "links": [
      [
        "Toyota Kentucky · Lineoff 05",
        "https://pressroom.toyota.com/album/2017-toyota-motor-manufacturing-kentucky-tmmk/"
      ],
      [
        "Toyota · Inspection and shipping",
        "https://global.toyota/en/company/plant-tours/inspection-shipping/"
      ],
      [
        "Plant location",
        "https://www.google.com/maps/search/?api=1&query=Toyota+Motor+Manufacturing+Kentucky+1001+Cherry+Blossom+Way+Georgetown"
      ]
    ]
  },
  {
    "name": "Delivery",
    "title": "Vehicle delivery",
    "en": "VEHICLE DELIVERY",
    "links": [
      [
        "State facility directory, page 5",
        "https://ced.ky.gov/edis/edisfiles/maps/japanese_owned_facilities_in_ky.pdf#page=5"
      ],
      [
        "Toyota logistics, page 7",
        "https://www.toyota.com/content/dam/tusa/usa/operations/toyota-operations-map-north-america-23.pdf#page=7"
      ],
      [
        "Distribution center location",
        "https://www.google.com/maps/search/?api=1&query=701+Cherry+Blossom+Way+Georgetown+KY"
      ]
    ]
  },
  {
    "name": "Spare parts",
    "title": "Service parts",
    "en": "SERVICE PARTS",
    "links": [
      [
        "Toyota · North American Parts Center Kentucky",
        "https://pressroom.toyota.com/parts-in-motion-inside-the-north-american-parts-center-kentucky-operations/"
      ],
      [
        "State facility directory, page 5",
        "https://ced.ky.gov/edis/edisfiles/maps/japanese_owned_facilities_in_ky.pdf#page=5"
      ],
      [
        "Parts center location",
        "https://www.google.com/maps/search/?api=1&query=Toyota+North+American+Parts+Center+Hebron+Kentucky"
      ]
    ]
  }
];

// Each step has an action, observation and part to watch.
const detail = [
  [
    [
      "Load the coil",
      "The uncoiler mandrel supports the steel coil from inside. The strip unwinds from the outer wrap.",
      "Uncoiler mandrel"
    ],
    [
      "Feed the strip",
      "The pinch rolls grip the leading edge and pull the strip forward as the coil unwinds.",
      "Pinch rolls"
    ],
    [
      "Level the strip",
      "Staggered rolls gently bend the strip back and forth to remove the curl while preserving its thickness.",
      "Leveling rolls"
    ],
    [
      "Cut to length",
      "The flat strip leaves the leveler in a continuous feed. A shear cuts it into blanks sized for stamping.",
      "Outfeed table"
    ],
    [
      "Send to stamping",
      "Flat blanks go to the press shop. Each body panel calls for a particular balance of strength and formability.",
      "Steel blanks"
    ]
  ],
  [
    [
      "Feed the blank",
      "The feed table slides a flat blank onto the lower die. With the press open, you can see the shape of the die beneath it.",
      "Blank and die"
    ],
    [
      "Hold the edges",
      "The blank holder grips the edges to control how the sheet flows into the die and reduce wrinkling.",
      "Blank holder"
    ],
    [
      "Draw the panel",
      "The upper die descends and draws the sheet into the cavity. The steel stretches and bends to take the shape of the die.",
      "Die cavity"
    ],
    [
      "Open the press",
      "The upper die rises so the panel can move on. Drawing, trimming and piercing often take place at separate stations.",
      "Upper die"
    ],
    [
      "Trim the panel",
      "A second die can trim excess material or punch holes. The tooling here illustrates the process without reproducing a specific vehicle die.",
      "Formed panel"
    ]
  ],
  [
    [
      "Locate the panels",
      "Fixtures hold the overlapping panels in alignment while the unpainted body shell takes shape.",
      "Locating fixture"
    ],
    [
      "Position the gun",
      "The robot guides the weld gun to the seam, placing one electrode on each side of the overlapping sheets.",
      "Robot wrist"
    ],
    [
      "Clamp the seam",
      "The electrodes squeeze the sheets together. The bright dot marks a weld location. Its size does not represent actual sparks.",
      "Electrodes"
    ],
    [
      "Make spot welds",
      "The robot makes one spot weld after another along the seam. Other joints may use different joining methods.",
      "Spot welds"
    ],
    [
      "Release the body",
      "The gun retracts and the unpainted body, called the body-in-white, moves on to paint. Robot paths and weld settings are illustrative.",
      "Body shell"
    ]
  ],
  [
    [
      "Prepare for paint",
      "The gray body shell has already undergone surface treatment and is ready for paint.",
      "Prepared shell"
    ],
    [
      "Approach the body",
      "The nozzle follows a planned path, keeping a gap between the spray head and the panel.",
      "Spray nozzle"
    ],
    [
      "Apply paint",
      "The dots show spray direction and the changing color shows coverage. The animation does not measure paint mist concentration.",
      "Spray pattern"
    ],
    [
      "Level and cure",
      "Painting involves several coats. Depending on the process, a coat may need time to level out, bake or cure.",
      "Coated surface"
    ],
    [
      "Check the finish",
      "Inspectors check the finish for uniformity before final assembly. The coating and oven settings are illustrative.",
      "Painted edges"
    ]
  ],
  [
    [
      "Bring lines together",
      "The painted body travels above the chassis. Look for the wheels, drivetrain and suspension on the lower line.",
      "Chassis and wheels"
    ],
    [
      "Align the modules",
      "The carriers align the body and chassis before the two move together vertically.",
      "Support cradle"
    ],
    [
      "Lower the body",
      "As the body descends, watch the gap between its lower edge and the tires narrow.",
      "Lower body edge"
    ],
    [
      "Fasten the body",
      "Once the mounting points line up, fasteners secure the body to the chassis. Other parts go on at separate stations.",
      "Mounting points"
    ],
    [
      "Complete the build",
      "The joined vehicle still needs final connections and checks before it can pass inspection.",
      "Joined vehicle"
    ]
  ],
  [
    [
      "Enter the bay",
      "The vehicle enters the light tunnel. This demonstration separates visual checks, functional tests and release.",
      "Light tunnel"
    ],
    [
      "Read reflections",
      "Reflected lines cross the paint and panel gaps. Breaks or distortions can reveal uneven surfaces and visible defects.",
      "Reflected lines"
    ],
    [
      "Test the vehicle",
      "Rollers beneath the wheels illustrate one type of test. Procedures and equipment vary by plant and vehicle model.",
      "Test rollers"
    ],
    [
      "Review results",
      "Inspectors record the results. Any faults require correction and a fresh check before shipment.",
      "Status tower"
    ],
    [
      "Release the car",
      "In this demonstration, the green light means the vehicle passed this check and can move on.",
      "Release light"
    ]
  ],
  [
    [
      "Stage the cars",
      "Vehicles that pass inspection wait in groups based on shipment schedules, dealer destinations and available capacity.",
      "Staging area"
    ],
    [
      "Deploy the ramp",
      "This two-level car carrier illustrates road transport. Look for the loading decks and the ramp that connects to the lower deck.",
      "Loading ramp"
    ],
    [
      "Drive aboard",
      "The vehicle follows the ramp onto its assigned deck. This illustrates loading without tracing an actual delivery route.",
      "Lower deck"
    ],
    [
      "Secure and verify",
      "The crew secures each vehicle, checks clearance and reviews the records. Colored bands mark the tie-down points.",
      "Tie-down points"
    ],
    [
      "Dispatch the load",
      "A car may travel by several modes of transport on its way to a dealer. This scene covers only loading for road transport.",
      "Loaded carrier"
    ]
  ],
  [
    [
      "Receive parts",
      "Service parts follow a separate route from finished vehicles. Staff check part numbers and quantities before assigning storage locations.",
      "Racks and bins"
    ],
    [
      "Find the bin",
      "The order identifies the storage location. Similar-looking parts can be easy to confuse.",
      "Bin location"
    ],
    [
      "Pick the part",
      "After checking the part number, the lift retrieves the selected bin. Follow the moving bin to track this order.",
      "Selected bin"
    ],
    [
      "Verify the order",
      "The bin travels along the roller conveyor. Staff verify its contents and destination before sorting.",
      "Roller conveyor"
    ],
    [
      "Ship the parts",
      "Parts leave for the service network to support repairs and maintenance. They ship separately from finished cars.",
      "Dispatch dock"
    ]
  ]
];

// Active equipment indices correspond to the five steps in each station.
const equipmentInfo = [
  {
    "active": [
      0,
      1,
      2,
      3,
      4
    ],
    "notes": [
      "The crane places the coil on the uncoiler. An expanding mandrel grips it from inside.",
      "Two rolls grip the leading edge and feed the strip into the leveler.",
      "Staggered rolls bend the strip back and forth to reduce the curl left by coiling.",
      "When the strip reaches the set length, the blade descends to cut a blank.",
      "Suction cups lift the blank and carry it along the beam to the stack."
    ]
  },
  {
    "active": [
      0,
      1,
      1,
      2,
      3
    ],
    "notes": [
      "A vacuum arm lifts the top blank from the stack and places it on the feed rollers.",
      "The blank holder grips the edges before the upper die draws the sheet into the cavity.",
      "When the press opens, grippers on both sides lift the panel and carry it to the trim die.",
      "The die cuts away excess metal. Scrap slides down the chute.",
      "Rollers carry the trimmed panel out of the press station."
    ]
  },
  {
    "active": [
      1,
      2,
      3,
      2,
      5
    ],
    "notes": [
      "A skid carries the floor pan assembly along the rails to the welding station.",
      "The fixture holds the body side panel in place so the overlapping edges line up.",
      "The robot travels on a rail and guides the weld gun to each spot in turn.",
      "Two electrodes clamp the overlapping sheets at the roof seam from opposite sides.",
      "The overhead hood captures welding fumes and draws them into the exhaust duct.",
      "Once the clamps release, the skid carries the body-in-white through the inspection station."
    ]
  },
  {
    "active": [
      1,
      0,
      0,
      3,
      4
    ],
    "notes": [
      "Robots travel along rails on both sides of the body, sweeping spray nozzles over the panels.",
      "Supply drums feed paint to the spray equipment through pipes.",
      "Fans circulate air through the spray booth. A filter wall captures overspray.",
      "Heat cures the coating as the body passes through the oven.",
      "Reflections from the light strips reveal uneven areas in the finish."
    ]
  },
  {
    "active": [
      0,
      1,
      2,
      3,
      1
    ],
    "notes": [
      "A powered trolley pulls the body carrier into position above the assembly lift.",
      "The carrier supports the body on both sides and opens outward after assembly.",
      "A scissor lift raises the chassis to meet the descending body.",
      "The balancer supports the weight of the torque tool so the operator can move it easily.",
      "Shelves keep modules and fasteners organized within reach of the assembly station."
    ]
  },
  {
    "active": [
      0,
      0,
      1,
      4,
      5
    ],
    "notes": [
      "Inspectors follow the reflected light strips to check the paint finish and panel gaps.",
      "The wheels turn on rollers while the car stays in place for testing.",
      "The pit gives inspectors a clear view of lines and connections beneath the car.",
      "A hose connects to the tailpipe to draw exhaust gases out of the test bay.",
      "The console brings the test results together for review before release.",
      "The green light indicates that the vehicle can leave the inspection bay."
    ]
  },
  {
    "active": [
      0,
      1,
      1,
      2,
      5
    ],
    "notes": [
      "Vehicles wait in marked spaces, grouped according to the shipping schedule.",
      "The carrier has two decks. The ramp folds down to give access to the lower deck.",
      "Chocks brace the tires and straps run over the tread to anchor points on the deck.",
      "Shelves store wheel chocks and tie-down straps within reach of the loading crew.",
      "The platform gives the crew a view of vehicle spacing and wheel restraints.",
      "The barrier beside the gatehouse rises once the crew verifies the shipping details."
    ]
  },
  {
    "active": [
      0,
      1,
      2,
      3,
      5
    ],
    "notes": [
      "The forks slide beneath a pallet to move a full load of parts at once.",
      "Each shelf and bin has an assigned location so staff can find the parts on an order.",
      "The lift aligns with the target shelf, retrieves the bin and lowers it to conveyor height.",
      "The transfer table turns to direct each bin onto its assigned roller conveyor.",
      "Staff match the parts to the order and prepare the package for shipment.",
      "Verified bins pass through the dock door to the loading area for dispatch."
    ]
  }
];
