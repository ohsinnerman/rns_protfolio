/**
 * Ten made-up businesses. Each has a small website drawn in code, so the page can show how different
 * websites should look without using a client's name. The backend's placeholders point here by `id`.
 */
export type SampleSite = {
  id: string;
  /** The type of business, for one ("Restaurant") and for a heading ("Restaurants"). */
  kind: string;
  plural: string;
  name: string;
  address: string;
  menu: string[];
  heading: string;
  line: string;
  button: string;
  chips: string[];
  swatches: string[];
  /** What a website of this kind usually needs. */
  includes: string[];
  colors: { page: string; ink: string; button: string; buttonInk: string };
  font: string;
  /** SVG shapes in a 1200 by 640 box. */
  art: string;
};

export const SAMPLES: SampleSite[] = [
  {
    id: "travel",
    kind: "Travel",
    plural: "Travel",
    name: "Monsoon Trails",
    address: "monsoontrails.example",
    menu: ["Trips", "Dates", "Stories"],
    heading: "Walk above the clouds",
    line: "Small group walks in the Western Ghats.",
    button: "Plan my trip",
    chips: ["Coorg, 2 nights", "Agumbe, 3 nights"],
    swatches: [],
    includes: ["Trips with dates and prices", "An enquiry that asks where, when and how many", "Photo stories from past trips"],
    colors: {
      page: "#f7c9a0",
      ink: "#1d2b2a",
      button: "#14403d",
      buttonInk: "#ffe9cf"
    },
    font: "\"Young Serif\",Georgia,serif",
    art: `<defs><linearGradient id="g-k" x2="0" y2="1"><stop stop-color="#f3a47c"/><stop offset="1" stop-color="#fbe0b4"/></linearGradient><linearGradient id="g-a" x2="0" y2="1"><stop stop-color="#c98f7d"/><stop offset="1" stop-color="#eec79f"/></linearGradient><linearGradient id="g-b" x2="0" y2="1"><stop stop-color="#7f8375"/><stop offset="1" stop-color="#c9b48f"/></linearGradient><linearGradient id="g-c" x2="0" y2="1"><stop stop-color="#2f5f57"/><stop offset="1" stop-color="#6f8c74"/></linearGradient></defs><rect width="1200" height="640" fill="url(#g-k)"/><circle cx="930" cy="230" r="90" fill="#fff0cf"/><path d="M0 430C120 380 200 400 300 370S480 330 580 340 760 300 860 270 1060 330 1200 260V640H0Z" fill="url(#g-a)"/><path d="M0 510C140 470 230 480 340 460S560 400 660 430 840 340 960 360 1110 420 1200 370V640H0Z" fill="url(#g-b)"/><path d="M0 570C160 520 300 560 430 530S690 460 800 500 1010 430 1200 480V640H0Z" fill="url(#g-c)"/><path d="M0 625C200 580 380 612 560 586S930 540 1200 590V640H0Z" fill="#14403d"/><path d="M1040 575C1042 520 1036 480 1046 430M1046 430C1020 412 998 418 982 436M1046 430C1070 408 1096 414 1112 434M1046 430C1034 400 1014 392 996 396M1046 430C1060 398 1082 392 1100 400" fill="none" stroke="#0d2c2a" stroke-width="9" stroke-linecap="round"/>`
  },
  {
    id: "food",
    kind: "Restaurant",
    plural: "Restaurants",
    name: "Tiffin House",
    address: "tiffinhouse.example",
    menu: ["Menu", "Offices", "Order"],
    heading: "Hot lunch at your desk by one",
    line: "Cooked this morning, carried by hand.",
    button: "Order for tomorrow",
    chips: ["Veg thali ₹140", "Lemon rice ₹90"],
    swatches: [],
    includes: ["A menu you can change yourself", "Ordering or table booking", "Location, hours and a call button"],
    colors: {
      page: "#ffcb52",
      ink: "#3a160b",
      button: "#c9371a",
      buttonInk: "#fff3dc"
    },
    font: "\"Titan One\",\"Gabarito\",sans-serif",
    art: `<circle cx="940" cy="400" r="320" fill="#f29a2e"/><ellipse cx="930" cy="622" rx="280" ry="24" fill="#b9561c"/><path d="M790 230C790 110 1070 110 1070 230" fill="none" stroke="#8d9ba0" stroke-width="20"/><rect x="774" y="220" width="20" height="340" rx="8" fill="#8d9ba0"/><rect x="1066" y="220" width="20" height="340" rx="8" fill="#a9b6ba"/><g fill="#d6dfe1"><path d="M800 240q130-56 260 0v22H800z"/><rect x="794" y="258" width="272" height="106" rx="16"/><rect x="794" y="374" width="272" height="106" rx="16"/><rect x="794" y="490" width="272" height="116" rx="22"/></g><g fill="#f4f8f8"><rect x="814" y="258" width="40" height="106"/><rect x="814" y="374" width="40" height="106"/><rect x="814" y="490" width="40" height="116"/></g><g fill="#a9b6ba"><rect x="986" y="258" width="80" height="106" rx="16"/><rect x="986" y="374" width="80" height="106" rx="16"/><rect x="986" y="490" width="80" height="116" rx="22"/></g><path d="M650 606c-10-56 56-84 90-46 28-28 74-6 68 46z" fill="#4f9a5c"/><circle cx="1140" cy="572" r="42" fill="#e8573c"/><circle cx="1090" cy="596" r="28" fill="#e8573c"/><path d="M1136 532q6-20 24-22" stroke="#2f6b3c" stroke-width="9" fill="none"/>`
  },
  {
    id: "school",
    kind: "School",
    plural: "Schools",
    name: "Northlight School",
    address: "northlight.example",
    menu: ["Admissions", "School life", "Notices"],
    heading: "Come and see a school day",
    line: "Nursery to class 10, near the lake.",
    button: "Book a visit",
    chips: ["Admissions open", "Term dates"],
    swatches: [],
    includes: ["An admission enquiry by class", "A notice board the office updates", "Photos of real classrooms and events"],
    colors: {
      page: "#a9c8ff",
      ink: "#0d1c4d",
      button: "#ff5a45",
      buttonInk: "#1a0906"
    },
    font: "\"Baloo 2\",\"Gabarito\",sans-serif",
    art: `<circle cx="940" cy="240" r="150" fill="#ffdf6b"/><rect x="640" y="340" width="560" height="300" fill="#f7f5ff"/><rect x="820" y="220" width="210" height="420" fill="#ff5a45"/><path d="M800 224L925 124 1050 224z" fill="#0d1c4d"/><circle cx="925" cy="300" r="42" fill="#f7f5ff"/><path d="M925 274v28h18" stroke="#0d1c4d" stroke-width="8" fill="none"/><path d="M873 640V480a52 52 0 0 1 104 0v160z" fill="#0d1c4d"/><g fill="#3a5be0"><rect x="670" y="390" width="50" height="74"/><rect x="744" y="390" width="50" height="74"/><rect x="670" y="504" width="50" height="74"/><rect x="744" y="504" width="50" height="74"/><rect x="1064" y="390" width="50" height="74"/><rect x="1138" y="390" width="50" height="74"/><rect x="1064" y="504" width="50" height="74"/><rect x="1138" y="504" width="50" height="74"/></g><path d="M0 640v-30q300-40 600-16t600 6v40z" fill="#4f9a5c"/>`
  },
  {
    id: "clinic",
    kind: "Healthcare",
    plural: "Healthcare",
    name: "Kaveri Clinic",
    address: "kaveri-clinic.example",
    menu: ["Doctors", "Visits", "Reports"],
    heading: "See a doctor this week",
    line: "Family care, six days a week.",
    button: "Find a time",
    chips: ["10:00", "10:30", "11:15"],
    swatches: [],
    includes: ["Doctors, their hours and what they treat", "Appointment requests by day and time", "Directions, parking and emergency numbers"],
    colors: {
      page: "#dcebdf",
      ink: "#12382e",
      button: "#12382e",
      buttonInk: "#f7f3ed"
    },
    font: "\"DM Sans\",sans-serif",
    art: `<path d="M660 640C640 380 780 150 1010 140S1300 300 1200 640z" fill="#f4b6a0"/><path d="M740 640C750 470 830 340 960 330S1190 430 1180 640z" fill="#e8836a"/><circle cx="910" cy="262" r="72" fill="#a85d43"/><path d="M838 258C832 174 988 164 984 262 968 222 910 212 890 226 862 232 850 248 838 258z" fill="#26160f"/><path d="M784 640C784 446 842 362 910 354S1046 440 1046 640z" fill="#f7f3ed"/><path d="M873 350C871 438 900 476 910 506 922 476 953 438 949 350" fill="none" stroke="#12382e" stroke-width="10"/><circle cx="910" cy="526" r="21" fill="#12382e"/><circle cx="910" cy="526" r="9" fill="#dcebdf"/><path d="M1100 640C1090 520 1120 440 1186 400 1196 500 1176 590 1138 640zM1088 640C1060 560 1010 530 970 540 990 600 1030 640 1060 640z" fill="#2f7a5f"/>`
  },
  {
    id: "retail",
    kind: "Retail",
    plural: "Retail",
    name: "Loom and Lane",
    address: "loomandlane.example",
    menu: ["Sarees", "Weavers", "Care"],
    heading: "Six yards, one pair of hands",
    line: "Handwoven cotton, bought from the weaver.",
    button: "See the new ones",
    chips: [],
    swatches: ["#8f1d3f", "#d98b1f", "#1f5a63", "#4a2b6b"],
    includes: ["A shop with photos, prices and stock", "UPI and card payments", "The story behind each product"],
    colors: {
      page: "#f3dfe0",
      ink: "#3b0d24",
      button: "#3b0d24",
      buttonInk: "#f3dfe0"
    },
    font: "\"Cormorant Garamond\",Georgia,serif",
    art: `<rect x="620" y="60" width="580" height="16" rx="8" fill="#7a4a2e"/><g><path d="M660 70h130c-6 180 14 360-4 540q-34 26-64 0t-60 6c14-190-10-360-2-546z" fill="#8f1d3f"/><path d="M790 70c-6 180 14 360-4 540q-12 10-26 12c12-190-8-370 0-552z" fill="#6c1330"/><path d="M660 470q66 20 130 0v26q-64 20-130 0zM659 520q66 20 130 0v60q-64 20-128 4z" fill="#d9a441"/></g><g><path d="M820 70h150c8 170-14 330 4 500q-40 30-78 2t-74 4c10-170-10-336-2-506z" fill="#1f5a63"/><path d="M930 70h40c8 170-14 330 4 500q-18 14-36 16c10-180-14-340-8-516z" fill="#143f46"/><path d="M822 430q74 22 146 0v22q-72 22-146 0zM822 476q76 22 146 0l2 62q-74 24-148 4z" fill="#f0c9b0"/></g><g><path d="M1000 70h170c-8 190 12 370 0 560q-46 24-86-2t-84 6c12-200-8-370 0-564z" fill="#d98b1f"/><path d="M1130 70h40c-8 190 12 370 0 560q-20 12-42 8c12-200-6-380 2-568z" fill="#b06b10"/><path d="M1000 500q84 22 168 0v24q-84 22-168 0zM1000 548q84 22 168 0v64q-84 22-168 4z" fill="#8f1d3f"/></g>`
  },
  {
    id: "industry",
    kind: "Manufacturing",
    plural: "Manufacturing",
    name: "Deccan Gearworks",
    address: "deccangear.example",
    menu: ["Products", "Capacity", "Quality"],
    heading: "Gears cut to ten microns",
    line: "Spur, helical and bevel, from 20 to 800 mm.",
    button: "Send a drawing",
    chips: ["Quote by drawing", "Spec sheets"],
    swatches: [],
    includes: ["Products with spec sheets to download", "Enquiries with a drawing attached", "Machines, capacity and certificates"],
    colors: {
      page: "#20262b",
      ink: "#f2efe8",
      button: "#f2b01e",
      buttonInk: "#1b1e21"
    },
    font: "\"Barlow Condensed\",\"Arial Narrow\",sans-serif",
    art: `<g fill="#59646c"><circle cx="960" cy="400" r="236"/><g id="g-t"><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(0 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(20 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(40 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(60 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(80 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(100 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(120 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(140 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(160 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(180 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(200 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(220 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(240 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(260 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(280 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(300 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(320 960 400)"/><rect x="934" y="126" width="52" height="60" rx="7" transform="rotate(340 960 400)"/></g></g><circle cx="960" cy="400" r="206" fill="#7f8b93"/><circle cx="960" cy="400" r="176" fill="#59646c"/><g fill="#20262b"><circle cx="960" cy="284" r="38" transform="rotate(0 960 400)"/><circle cx="960" cy="284" r="38" transform="rotate(60 960 400)"/><circle cx="960" cy="284" r="38" transform="rotate(120 960 400)"/><circle cx="960" cy="284" r="38" transform="rotate(180 960 400)"/><circle cx="960" cy="284" r="38" transform="rotate(240 960 400)"/><circle cx="960" cy="284" r="38" transform="rotate(300 960 400)"/></g><circle cx="960" cy="400" r="66" fill="#c4cdd2"/><circle cx="960" cy="400" r="34" fill="#20262b"/><g fill="#f2b01e"><circle cx="650" cy="560" r="96"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(0 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(30 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(60 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(90 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(120 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(150 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(180 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(210 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(240 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(270 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(300 650 560)"/><rect x="634" y="446" width="32" height="34" rx="5" transform="rotate(330 650 560)"/></g><circle cx="650" cy="560" r="32" fill="#20262b"/><path d="M760 250a250 250 0 0 1 130-86" stroke="#aeb9bf" stroke-width="12" fill="none" stroke-linecap="round"/>`
  },
  {
    id: "homes",
    kind: "Real estate",
    plural: "Real estate",
    name: "Banyan Homes",
    address: "banyanhomes.example",
    menu: ["Homes", "Plans", "Visit"],
    heading: "Homes around a courtyard",
    line: "Twelve houses, one old banyan tree.",
    button: "Plan a visit",
    chips: ["2 and 3 bedrooms", "Floor plans"],
    swatches: [],
    includes: ["Homes with plans, sizes and prices", "A site visit request by day", "Progress photos as building goes on"],
    colors: {
      page: "#cfe3dc",
      ink: "#1f2f2b",
      button: "#a63d1e",
      buttonInk: "#fff1e6"
    },
    font: "\"Archivo Narrow\",\"Arial Narrow\",sans-serif",
    art: `<circle cx="1010" cy="170" r="70" fill="#fff4d6"/><path d="M560 640V360l150-90 150 90v280z" fill="#f3e6d4"/><path d="M540 366l170-104 170 104-14 22-156-94-156 94z" fill="#a63d1e"/><path d="M860 640V400h340v240z" fill="#e6cfb2"/><path d="M840 404h380v-26H870z" fill="#c4562f"/><g fill="#5a3a28"><path d="M900 640V510a40 40 0 0 1 80 0v130zM1000 640V510a40 40 0 0 1 80 0v130zM1100 640V510a40 40 0 0 1 80 0v130z"/></g><rect x="672" y="470" width="76" height="170" rx="38" fill="#5a3a28"/><g fill="#2f6b5b"><rect x="596" y="430" width="50" height="60" rx="6"/><rect x="774" y="430" width="50" height="60" rx="6"/></g><path d="M1140 640C1150 500 1130 430 1170 330l26 6c-20 90-4 190 4 304z" fill="#6b4a34"/><g fill="#3f7d58"><circle cx="1130" cy="280" r="84"/><circle cx="1220" cy="240" r="100"/><circle cx="1180" cy="330" r="66"/></g><path d="M0 640v-14q600-22 1200 0v14z" fill="#3f7d58"/>`
  },
  {
    id: "stay",
    kind: "Hotel",
    plural: "Hotels and stays",
    name: "Backwater House",
    address: "backwaterhouse.example",
    menu: ["Rooms", "Food", "Getting here"],
    heading: "Sleep where the boats stop",
    line: "Six rooms on the water, breakfast included.",
    button: "Check dates",
    chips: ["Direct booking", "Boat pickup"],
    swatches: [],
    includes: ["Rooms with photos and real prices", "A date check without a middleman", "How to reach you, by road and by boat"],
    colors: {
      page: "#123c4a",
      ink: "#ffeccd",
      button: "#ff9d5c",
      buttonInk: "#2b1407"
    },
    font: "\"Young Serif\",Georgia,serif",
    art: `<defs><linearGradient id="g-s" x2="0" y2="1"><stop stop-color="#123c4a"/><stop offset="1" stop-color="#d9764a"/></linearGradient><linearGradient id="g-w" x2="0" y2="1"><stop stop-color="#b9603f"/><stop offset="1" stop-color="#0d2c38"/></linearGradient></defs><rect width="1200" height="430" fill="url(#g-s)"/><circle cx="960" cy="400" r="92" fill="#ffd08a"/><path d="M0 430q200-30 420-14t420-8 360-4v30H0z" fill="#0f3640"/><rect y="430" width="1200" height="210" fill="url(#g-w)"/><g fill="#ffd08a" opacity=".75"><rect x="890" y="446" width="140" height="7"/><rect x="910" y="470" width="96" height="6"/><rect x="930" y="494" width="60" height="6"/></g><path d="M640 500h440q50-6 74-44 6 74-70 94H700q-48-8-60-50z" fill="#2b1407"/><path d="M700 500V440q0-88 100-92h180q92 6 96 92v60z" fill="#a9713f"/><path d="M700 440q0-88 100-92h180q92 6 96 92-190-20-376 0z" fill="#c98f54"/><g fill="#ffe2a8"><rect x="740" y="452" width="56" height="42" rx="6"/><rect x="820" y="452" width="56" height="42" rx="6"/><rect x="900" y="452" width="56" height="42" rx="6"/><rect x="980" y="452" width="56" height="42" rx="6"/></g><path d="M1160 430C1150 330 1172 250 1160 180M1160 180c-34-24-66-18-86 6M1160 180c30-26 60-24 80 0M1160 180c-14-36-40-48-66-44M1160 180c14-34 38-44 60-36" stroke="#0a2028" stroke-width="12" fill="none" stroke-linecap="round"/>`
  },
  {
    id: "gym",
    kind: "Fitness",
    plural: "Fitness",
    name: "Iron Street Gym",
    address: "ironstreet.example",
    menu: ["Classes", "Coaches", "Join"],
    heading: "Lift before work",
    line: "Open from five, six days a week.",
    button: "Try one class free",
    chips: ["5:30 Strength", "6:30 Boxing"],
    swatches: [],
    includes: ["A timetable people can read on the way", "A free first visit, booked in two taps", "Coaches, plans and prices"],
    colors: {
      page: "#ff5b2e",
      ink: "#17100c",
      button: "#17100c",
      buttonInk: "#fff0e8"
    },
    font: "\"Anton\",\"Arial Narrow\",sans-serif",
    art: `<circle cx="900" cy="370" r="300" fill="#ff7d4f"/><g transform="rotate(-18 900 370)"><rect x="480" y="354" width="840" height="32" rx="14" fill="#d9d4cf"/><rect x="480" y="354" width="840" height="11" rx="5" fill="#f7f4f1"/><g fill="#17100c"><rect x="610" y="190" width="62" height="360" rx="20"/><rect x="1128" y="190" width="62" height="360" rx="20"/></g><g fill="#3a2a22"><rect x="556" y="236" width="48" height="268" rx="16"/><rect x="1196" y="236" width="48" height="268" rx="16"/></g><g fill="#fff0e8"><rect x="622" y="210" width="10" height="320" rx="5"/><rect x="1140" y="210" width="10" height="320" rx="5"/></g><g fill="#8f8a86"><rect x="676" y="336" width="26" height="68" rx="6"/><rect x="1098" y="336" width="26" height="68" rx="6"/></g></g>`
  },
  {
    id: "events",
    kind: "Events",
    plural: "Weddings and events",
    name: "Marigold Weddings",
    address: "marigold.example",
    menu: ["Weddings", "Places", "Ask"],
    heading: "Two families, one long table",
    line: "We plan the day so you can be in it.",
    button: "Check your date",
    chips: ["Past weddings", "Date check"],
    swatches: [],
    includes: ["Past events, told in photos", "A date check before anyone calls", "What is included, in plain words"],
    colors: {
      page: "#6d0f31",
      ink: "#ffe6c2",
      button: "#ffb02e",
      buttonInk: "#3b0a17"
    },
    font: "\"Rozha One\",Georgia,serif",
    art: `<path d="M1200 640H620q40-150 290-160t290 40z" fill="#8a1a42"/><path d="M640 640v-60h560v60z" fill="#ffe6c2"/><path d="M640 580h560v14H640z" fill="#e8c491"/><g fill="#c98f3c"><path d="M720 580q-6-46 26-46t26 46zM900 580q-6-46 26-46t26 46zM1080 580q-6-46 26-46t26 46z"/></g><g fill="#ffd77a"><path d="M746 530q-14-22 0-44 14 22 0 44zM926 530q-14-22 0-44 14 22 0 44zM1106 530q-14-22 0-44 14 22 0 44z"/></g><circle cx="560" cy="-6" r="28" fill="#ffb02e"/><circle cx="575" cy="37" r="24" fill="#ff7a1f"/><circle cx="591" cy="77" r="28" fill="#ffb02e"/><circle cx="606" cy="112" r="24" fill="#ff7a1f"/><circle cx="622" cy="143" r="28" fill="#ffb02e"/><circle cx="637" cy="170" r="24" fill="#ff7a1f"/><circle cx="653" cy="192" r="28" fill="#ffb02e"/><circle cx="668" cy="211" r="24" fill="#ff7a1f"/><circle cx="684" cy="225" r="28" fill="#ffb02e"/><circle cx="699" cy="236" r="24" fill="#ff7a1f"/><circle cx="715" cy="242" r="28" fill="#ffb02e"/><circle cx="730" cy="244" r="24" fill="#ff7a1f"/><circle cx="745" cy="242" r="28" fill="#ffb02e"/><circle cx="761" cy="236" r="24" fill="#ff7a1f"/><circle cx="776" cy="225" r="28" fill="#ffb02e"/><circle cx="792" cy="211" r="24" fill="#ff7a1f"/><circle cx="807" cy="192" r="28" fill="#ffb02e"/><circle cx="823" cy="170" r="24" fill="#ff7a1f"/><circle cx="838" cy="143" r="28" fill="#ffb02e"/><circle cx="854" cy="112" r="24" fill="#ff7a1f"/><circle cx="869" cy="77" r="28" fill="#ffb02e"/><circle cx="885" cy="37" r="24" fill="#ff7a1f"/><circle cx="900" cy="-6" r="28" fill="#ffb02e"/><circle cx="860" cy="-6" r="28" fill="#ffb02e"/><circle cx="877" cy="46" r="24" fill="#ff7a1f"/><circle cx="895" cy="93" r="28" fill="#ffb02e"/><circle cx="912" cy="135" r="24" fill="#ff7a1f"/><circle cx="929" cy="173" r="28" fill="#ffb02e"/><circle cx="946" cy="205" r="24" fill="#ff7a1f"/><circle cx="964" cy="232" r="28" fill="#ffb02e"/><circle cx="981" cy="254" r="24" fill="#ff7a1f"/><circle cx="998" cy="272" r="28" fill="#ffb02e"/><circle cx="1015" cy="284" r="24" fill="#ff7a1f"/><circle cx="1033" cy="292" r="28" fill="#ffb02e"/><circle cx="1050" cy="294" r="24" fill="#ff7a1f"/><circle cx="1067" cy="292" r="28" fill="#ffb02e"/><circle cx="1085" cy="284" r="24" fill="#ff7a1f"/><circle cx="1102" cy="272" r="28" fill="#ffb02e"/><circle cx="1119" cy="254" r="24" fill="#ff7a1f"/><circle cx="1136" cy="232" r="28" fill="#ffb02e"/><circle cx="1154" cy="205" r="24" fill="#ff7a1f"/><circle cx="1171" cy="173" r="28" fill="#ffb02e"/><circle cx="1188" cy="135" r="24" fill="#ff7a1f"/><circle cx="1205" cy="93" r="28" fill="#ffb02e"/><circle cx="1223" cy="46" r="24" fill="#ff7a1f"/><circle cx="1240" cy="-6" r="28" fill="#ffb02e"/><circle cx="640" cy="270" r="22" fill="#ff7a1f"/><circle cx="640" cy="314" r="22" fill="#ffb02e"/><circle cx="640" cy="358" r="22" fill="#ff7a1f"/><circle cx="640" cy="402" r="22" fill="#ffb02e"/><circle cx="640" cy="446" r="22" fill="#ff7a1f"/><circle cx="1010" cy="290" r="22" fill="#ff7a1f"/><circle cx="1010" cy="334" r="22" fill="#ffb02e"/><circle cx="1010" cy="378" r="22" fill="#ff7a1f"/><circle cx="1010" cy="422" r="22" fill="#ffb02e"/><circle cx="1010" cy="466" r="22" fill="#ff7a1f"/><circle cx="1010" cy="510" r="22" fill="#ffb02e"/><circle cx="1010" cy="554" r="22" fill="#ff7a1f"/><circle cx="1010" cy="598" r="22" fill="#ffb02e"/><circle cx="1130" cy="290" r="22" fill="#ff7a1f"/><circle cx="1130" cy="334" r="22" fill="#ffb02e"/><circle cx="1130" cy="378" r="22" fill="#ff7a1f"/><circle cx="1130" cy="422" r="22" fill="#ffb02e"/><circle cx="1130" cy="466" r="22" fill="#ff7a1f"/><circle cx="1130" cy="510" r="22" fill="#ffb02e"/>`
  }
];

/** The six kinds shown on the public pages. The rest appear in the admin page. */
export const FEATURED = SAMPLES.slice(0, 6);

export const findSample = (id: string | null) => SAMPLES.find((sample) => sample.id === id);
