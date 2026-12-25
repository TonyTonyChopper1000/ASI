/* All content lives here. Replace these objects with live data later; nothing else needs to change.
   PUBLIC holds published figures. Everything else is sample content: investors are described by type, never by name. */
const PUBLIC = { proposals: 714, converted: 526, grounded: 303, promised: 22.6, convertedValue: 17.1, groundedValue: 7.3, davos: [2027, 0, 18] };

const SECTORS = [
  { name: 'AI and data centres', short: 'AI', place: 'Visakhapatnam', policy: 'Data Centre Policy 4.0',
    investors: ['Cloud operator, United States', 'Sovereign AI fund, UAE', 'Subsea cable builder, France', 'Cooling systems maker, Sweden', 'Colocation group, Singapore', 'AI server assembler, Taiwan', 'Power electronics firm, Switzerland', 'Model training lab, Canada'],
    decides: 'Chief executive, with the head of infrastructure', wants: 'A second Asian site with clean power agreed in writing', worry: 'Whether the substation is ready before the servers are',
    opener: 'You need power on a fixed date. Let us start with the date.', offer: 'Coastal land, cable landing and a single power agreement', ask: 'A site visit to Visakhapatnam within 30 days', fits: ['Clean power', 'Cable landing', 'Large flat sites'], answers: ['Renewable supply from Rayalaseema', 'Landing points at Visakhapatnam', 'Land parcels near the coast'] },
  { name: 'Energy and hydrogen', short: 'Energy', place: 'Pudimadaka', policy: 'Integrated Clean Energy Policy',
    investors: ['Electrolyser maker, Denmark', 'Green ammonia buyer, Japan', 'Wind turbine maker, Germany', 'Pumped storage builder, Austria', 'Solar cell maker, South Korea', 'Energy pension fund, Netherlands', 'Shipping fuel supplier, Norway', 'Battery storage firm, Australia'],
    decides: 'Chief executive, with the board energy committee', wants: 'A port-side plant with a buyer already signed', worry: 'Who takes the ammonia in the first five years',
    opener: 'We would rather bring you a buyer than another incentive.', offer: 'Port-side land, desalinated water and wheeling support', ask: 'A joint term sheet with one Asian buyer', fits: ['Port access', 'Cheap renewables', 'A firm buyer'], answers: ['Deep water beside the plant', 'Wind and sun in Anantapur and Kurnool', 'Buyer meetings held the same week'] },
  { name: 'Chips and electronics', short: 'Chips', place: 'Sri City', policy: 'Semiconductor and Display Fab Policy 4.0',
    investors: ['Chip packager, Taiwan', 'Display maker, South Korea', 'Sensor maker, Germany', 'Circuit board maker, Japan', 'Test equipment firm, Netherlands', 'Camera module maker, Vietnam', 'Compound chip fab, United Kingdom', 'Specialty gas supplier, France'],
    decides: 'Chairperson and founder, advised by the operations head', wants: 'A plant near a port, an airport and trained technicians', worry: 'Finding 2,000 technicians in the first year',
    opener: 'Before we talk land, may we show you the people?', offer: 'Ready-built sheds and a technician course built to your line', ask: 'A letter of intent for the first packaging line', fits: ['Technicians', 'Clean water', 'Fast exports'], answers: ['Training seats reserved near Tirupati', 'Dedicated industrial supply', 'Ports and airport within a short drive'] },
  { name: 'Ports and logistics', short: 'Ports', place: 'Krishnapatnam', policy: 'Maritime Policy',
    investors: ['Terminal operator, Denmark', 'Port fund, UAE', 'Shipbuilder, South Korea', 'Cold-chain operator, Norway', 'Warehouse developer, Singapore', 'Freight software firm, Germany', 'Dredging group, Belgium', 'Air cargo handler, Luxembourg'],
    decides: 'Group chief executive, with the regional head', wants: 'An east-coast gateway with guaranteed inland cargo', worry: 'Rail links that lag behind the berth',
    opener: 'Your berth is the easy part. Here is the rail plan.', offer: 'Berths, back-up land and a named rail coordinator', ask: 'Agreement to study one terminal together', fits: ['Deep draft', 'Inland cargo', 'Rail link'], answers: ['Natural depth on the southern coast', 'Factories along the industrial corridors', 'One officer answerable for the last mile'] },
  { name: 'Aerospace and defence', short: 'Defence', place: 'Lepakshi', policy: 'Aerospace and Defence Policy 4.0',
    investors: ['Drone maker, Israel', 'Aero-engine parts firm, France', 'Satellite builder, Italy', 'Composite maker, Japan', 'Radar maker, Sweden', 'Aircraft repair group, Germany', 'Launch start-up, United States', 'Avionics firm, United Kingdom'],
    decides: 'Chief executive, with the export control counsel', wants: 'A plant close to Bengaluru suppliers, with room to test', worry: 'Clearances that restart each time a form changes',
    opener: 'One file, one officer, one date for every clearance.', offer: 'Land near the Bengaluru corridor and a testing range request', ask: 'A list of the clearances they fear most', fits: ['Supplier base', 'Test range', 'Clearances'], answers: ['An hour or so from Bengaluru airport', 'Open land in the south-west', 'A single tracked clearance file'] },
  { name: 'Pharma and biotech', short: 'Pharma', place: 'Nakkapalli', policy: 'Industrial Development Policy 4.0',
    investors: ['Vaccine maker, Belgium', 'Biologics plant builder, Switzerland', 'Enzyme maker, Denmark', 'Contract drug maker, South Korea', 'Active ingredient buyer, Germany', 'Diagnostics firm, United States', 'Medical device maker, Ireland', 'Bio-foundry, Singapore'],
    decides: 'Chief executive, with the head of quality', wants: 'A second source of ingredients outside one country', worry: 'Effluent treatment that passes a foreign inspection',
    opener: 'Your inspectors are welcome before your money is.', offer: 'Shared effluent treatment and plug-in plots', ask: 'A quality team visit to the coast', fits: ['Treatment plant', 'Skilled chemists', 'Second source'], answers: ['Shared treatment in the park', 'An established pharma belt near Visakhapatnam', 'Existing ingredient makers nearby'] },
  { name: 'Food and agritech', short: 'Food', place: 'Chittoor', policy: 'Food Processing Policy 4.0',
    investors: ['Fruit processor, Netherlands', 'Seafood brand, Japan', 'Irrigation firm, Israel', 'Dairy group, New Zealand', 'Spice buyer, Germany', 'Plant protein maker, Canada', 'Packaging firm, Finland', 'Farm robotics firm, Australia'],
    decides: 'Chief executive, with the head of sourcing', wants: 'Steady supply with traceable farms', worry: 'Quality that changes from one truck to the next',
    opener: 'Let us begin with one crop and one season.', offer: 'Farmer groups, cold storage and testing labs', ask: 'A one-season buying pilot', fits: ['Steady supply', 'Traceability', 'Cold storage'], answers: ['Mango, shrimp, chilli and more', 'Farmer groups on digital records', 'Cold-chain sites beside the farms'] }
];

const SIGNALS = [
  { sector: 2, dot: 6, when: 'Today', what: 'A Taiwanese chip packager tells shareholders it will add a plant outside East Asia.', move: 'Send the Sri City site file this week.' },
  { sector: 1, dot: 13, when: 'Yesterday', what: 'A Japanese utility opens a tender for green ammonia from 2030.', move: 'Bring the buyer and a plant maker into one meeting.' },
  { sector: 0, dot: 24, when: '3 days ago', what: 'A Gulf sovereign fund names India as its next AI market.', move: 'Ask for a Davos meeting now.' },
  { sector: 5, dot: 38, when: 'This week', what: 'A Belgian vaccine maker begins looking for a second supplier.', move: 'Invite its quality team to the coast.' },
  { sector: 3, dot: 55, when: 'This week', what: 'A Danish terminal operator appoints a new head for South Asia.', move: 'Be the first state to call.' }
];

const MINUTES = [
  { from: 0, name: 'Open', key: 'opener', tip: 'Speak to their worry first. Leave the brochure closed.' },
  { from: 5, name: 'Listen', key: 'worry', tip: 'Ask about this, then stay quiet. They will tell you the real condition.' },
  { from: 12, name: 'Offer', key: 'offer', tip: 'Offer only what the department has already cleared.' },
  { from: 20, name: 'Ask', key: 'ask', tip: 'One request. A small yes today beats a large maybe.' },
  { from: 26, name: 'Close', key: 'close', tip: 'Name the officer, the date and the next call before you stand up.' }
];

const STUCK = [
  { who: 'Display maker, South Korea', stage: 'Signed', why: 'Water allocation not issued', days: 41, owner: 'Water Resources' },
  { who: 'Pumped storage builder, Austria', stage: 'Converted', why: 'Forest clearance query unanswered', days: 33, owner: 'Energy' },
  { who: 'Cold-chain operator, Norway', stage: 'Converted', why: 'Road to the site not sanctioned', days: 26, owner: 'Roads and Buildings' },
  { who: 'Fruit processor, Netherlands', stage: 'Signed', why: 'Waiting for a second site visit', days: 12, owner: 'Industries' }
];

const DECISIONS = [
  { what: 'Release water for the display plant', why: 'Unblocks the oldest stalled project in the south.', town: 'Sri City', yes: 'Sent to Water Resources' },
  { what: 'Meet the Gulf AI fund first at Davos', why: 'Its decision is due before the end of March.', town: 'Visakhapatnam', yes: 'First slot held' },
  { what: 'Name one officer for the Lepakshi clearances', why: 'Three aerospace firms are waiting on the same answer.', town: 'Lepakshi', yes: 'Nomination requested' }
];

const RIVALS = [
  { names: 'OpenAI, Google Gemini, Perplexity', gives: 'AI-powered deep research', reach: 2 },
  { names: 'Elicit, Consensus', gives: 'Academic literature review and evidence', reach: 2 },
  { names: 'Patsnap, Clarivate, IQVIA', gives: 'Patent, scientific and healthcare intelligence', reach: 2 },
  { names: 'AlphaSense', gives: 'Market intelligence with expert insights', reach: 2 },
  { names: 'Aranca, Evalueserve, PreScouter, FutureBridge', gives: 'Analysts, technology scouting and custom research', reach: 2 },
  { names: 'GLG, Kolabtree', gives: 'Experts and scientists on demand', reach: 2 }
];

/* 64 real towns, [name, longitude, latitude] (approximate). Joined by their shortest links they draw the state. */
const TOWNS = [['Amaravati',80.52,16.54],['Visakhapatnam',83.22,17.69],['Pudimadaka',83.0,17.49],['Sri City',79.97,13.53],['Krishnapatnam',80.1,14.26],['Lepakshi',77.6,13.8],['Nakkapalli',82.7,17.4],['Chittoor',79.1,13.22],
['Ichchapuram',84.69,19.11],['Palasa',84.41,18.77],['Tekkali',84.23,18.6],['Srikakulam',83.9,18.3],['Parvathipuram',83.43,18.78],['Bobbili',83.37,18.57],['Vizianagaram',83.4,18.11],['Araku',82.87,18.33],['Paderu',82.67,18.08],['Chintapalle',82.35,17.87],['Tuni',82.55,17.35],['Kakinada',82.24,16.96],['Rampachodavaram',81.78,17.44],['Chintoor',81.4,17.74],['Rajahmundry',81.8,17.0],['Amalapuram',82.0,16.58],['Bhimavaram',81.52,16.54],['Eluru',81.1,16.71],['Jangareddygudem',81.3,17.12],['Tiruvuru',80.61,17.11],['Machilipatnam',81.14,16.19],['Avanigadda',80.92,16.02],['Jaggayyapeta',80.1,16.89],['Guntur',80.44,16.3],['Bapatla',80.47,15.9],['Narasaraopet',80.05,16.24],['Macherla',79.44,16.48],['Vinukonda',79.74,16.05],['Ongole',80.05,15.5],['Markapur',79.27,15.73],['Srisailam',78.87,16.07],['Giddalur',78.92,15.38],['Kandukur',79.9,15.22],['Kavali',79.99,14.91],['Udayagiri',79.3,14.87],['Nellore',79.99,14.44],['Gudur',79.85,14.15],['Tirupati',79.42,13.63],['Kuppam',78.34,12.75],['Madanapalle',78.5,13.55],['Rayachoti',78.75,14.05],['Rajampet',79.16,14.19],['Kadapa',78.82,14.47],['Badvel',79.06,14.74],['Proddatur',78.55,14.75],['Pulivendula',78.23,14.42],['Kadiri',78.16,14.11],['Hindupur',77.49,13.83],['Dharmavaram',77.72,14.41],['Anantapur',77.6,14.68],['Rayadurg',76.85,14.7],['Guntakal',77.38,15.17],['Adoni',77.28,15.63],['Kurnool',78.04,15.83],['Nandyal',78.48,15.48],['Dhone',77.87,15.4]];
