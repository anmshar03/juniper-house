var APP_DATA = {
	// Project metadata
	name: "Project Title",
	// Global settings
	settings: {
		mouseViewMode: "drag",
		autorotateEnabled: false,
		fullscreenButton: true,
		viewControlButtons: true,
	},
	// Scenes configuration
	// Note: Images assumed to be in tiles/${area}/{scene-id}/{z}/{f}/{y}/{x}.jpg with preview.jpg
	areas: [
		{
			id: "juniper_house",
			name: "Juniper House",
			scenes: [
				{
					id: "0-1",
					name: "Front Exterior",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -1.5431409118502426,
							pitch: 0.2660134333670321,
							rotation: 0,
							target: "1-2",
						},
					],
					infoHotspots: [
						{
							yaw: -0.8507011889843241,
							pitch: -0.055542889996857525,
							title: "Juniper House",
							text: "<p style='text-align:justify;'>Welcome to Juniper House, home of the Indigenous Student Resource Centre located at 208 Elizabeth Avenue. Open to Indigenous students Monday – Friday.<br>Ramp access is located at the rear of the house.</p>",
						},
					],
				},
				{
					id: "1-2",
					name: "2",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: 1.618497602051515,
							pitch: 0.368468273797367,
							rotation: 0,
							target: "0-1",
						},
						{
							yaw: -1.1550785555805128,
							pitch: 0.32320933235705773,
							rotation: 0.7853981633974483,
							target: "2-3",
						},
					],
					infoHotspots: [
						{
							yaw: -0.42751160180118575,
							pitch: -0.006372468542785725,
							title: "Juniper House",
							text: "<p style='text-align:justify;'>Welcome to Juniper House, home of the Indigenous Student Resource Centre located at 208 Elizabeth Avenue. Open to Indigenous students Monday – Friday.<br>Ramp access is located at the rear of the house.</p>",
						},
						],
				},
				{
					id: "2-3",
					name: "3",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -2.932015162448243,
						pitch: 0.004825157946541481,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: -0.6883370074144057,
							pitch: 0.3671076957865669,
							rotation: 5.497787143782138,
							target: "1-2",
						},
						{
							yaw: -3.1327993926170983,
							pitch: 0.16582493513953267,
							rotation: 0,
							target: "3-4",
						},
					],
					infoHotspots: [],
				},
				{
					id: "3-4",
					name: "4",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -2.8274348566282743,
						pitch: 0.16949083089248163,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: 0.16441595067341552,
							pitch: 0.42638509870358376,
							rotation: 0,
							target: "2-3",
						},
						{
							yaw: -3.0626507277684496,
							pitch: 0.581921935933563,
							rotation: 0,
							target: "4-5",
						},
					],
					infoHotspots: [],
				},
				{
					id: "4-5",
					name: "5",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: 2.9963029666496137,
						pitch: 0.1565265704789418,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: -0.021144734506215457,
							pitch: 0.47832690374868037,
							rotation: 0,
							target: "3-4",
						},
						{
							yaw: -1.728136000093036,
							pitch: 0.47169239527912055,
							rotation: 0,
							target: "6--60",
						},
						{
							yaw: 1.6733691621889015,
							pitch: 0.5388827551115831,
							rotation: 0,
							target: "5-60",
						},
					],
					infoHotspots: [
						{
							yaw: -2.6094772368942962,
							pitch: 0.12570413005412462,
							title: "Photocopier",
							text: "Indigenous students have access to free printing and photocopying at Juniper House.",
						},
						{
							yaw: 1.1734167257110215,
							pitch: -0.38092835150638393,
							title: "Social Room",
							text: "<p style='text-align:justify;'>A casual student gathering space that is also used for cultural activities. This room is a designated smudge space and has plenty of comfortable seating with tables, casual workspace, and an immersive pod. Tables are often set up here for communal study and crafting sessions.</p>",
						},
					],
				},
				{
					id: "5-60",
					name: "Social Room",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: 2.2513803358362914,
						pitch: 0.26346306039749834,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: -1.9331389133770003,
							pitch: 0.5250669852536323,
							rotation: 0,
							target: "15-7",
						},
						{
							yaw: -0.24041390076176405,
							pitch: 0.42929196377705914,
							rotation: 0,
							target: "4-5",
						},
					],
					infoHotspots: [
						{
							yaw: -0.996330206362126,
							pitch: 0.08898117181721332,
							title: "Lending Library",
							text: "<div>We maintain a small collection of works by Indigenous authors in our lending library. Students can check out books from this collection.</div>",
						},
						{
							yaw: 2.912079958930036,
							pitch: 0.11541965180636637,
							title: "Hydroponics",
							text: "<div>We have a small hydroponics system growing herbs and lettuce. Students are welcome to help out caring for the plants and to take home some greens. Just ask a staff member to learn more!</div>",
						},
						{
							yaw: 1.10836595240184,
							pitch: 0.011891942899387331,
							title: "Social Room",
							text: "<p style='text-align:justify;'>A casual student gathering space that is also used for cultural activities. This room is a designated smudge space and has plenty of comfortable seating with tables, casual workspace, and an immersive pod. Tables are often set up here for communal study and crafting sessions.</p>",
						},
						{
							yaw: 1.934665888194929,
							pitch: 0.016399432466554842,
							title: "Craft Corner",
							text: "<div>Students are welcome to unwind with the crafting supplies available. We also have boardgames!</div>",
						},
					],
				},
				{
					id: "6--60",
					name: "-6.0",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -2.986987161794506,
							pitch: 0.5381300108954328,
							rotation: 0,
							target: "4-5",
						},
						{
							yaw: 0.25016507676208377,
							pitch: 0.42978611724924143,
							rotation: 0,
							target: "16--7",
						},
						{
							yaw: -1.1541593239948966,
							pitch: 0.8250576566884043,
							rotation: 0,
							target: "7--61",
						},
					],
					infoHotspots: [
						{
							yaw: -2.3908062749468435,
							pitch: 0.2758974582733753,
							title: "Photocopier",
							text: "Indigenous students have access to free printing and photocopying at Juniper House.",
						},
						{
							yaw: 2.0237515406572797,
							pitch: 0.014193409693785242,
							title: "Staff office",
							text: "One of four staff offices located in Juniper House.",
						},
						{
							yaw: -2.948191947898982,
							pitch: -0.0032069161487804365,
							title: "Social Room",
							text: "<div>A casual student gathering space that is also used for cultural activities. This room is a designated smudge space, and has plenty of comfortable seating with tables, casual workspace, and a immersive pod. Tables are often set up here for communal study and crafting sessions.</div>",
						},
					],
				},
				{
					id: "7--61",
					name: "-6.1",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -1.9584453382384375,
							pitch: 0.9055221128015791,
							rotation: 0,
							target: "6--60",
						},
						{
							yaw: 1.0465868010283899,
							pitch: 0.7236863513200582,
							rotation: 0,
							target: "8--620",
						},
					],
					infoHotspots: [
						{
							yaw: -1.7320634547631428,
							pitch: 0.033518301935020034,
							title: "Staff office",
							text: "One of four staff offices located in Juniper House.",
						},
					],
				},
				{
					id: "8--620",
					name: "Kitchen",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -1.6801195915806524,
						pitch: 0.1808473144357965,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: -1.7552690482004056,
							pitch: 0.613503634700491,
							rotation: 0,
							target: "10--621",
						},
						{
							yaw: 2.275311374463178,
							pitch: 0.7561424902193501,
							rotation: 0,
							target: "7--61",
						},
						{
							yaw: 0.6580579973986218,
							pitch: 0.8207975895349211,
							rotation: 0,
							target: "9-621",
						},
					],
					infoHotspots: [
						{
							yaw: -2.1086649726505353,
							pitch: 0.05678223034476915,
							title: "Kitchen",
							text: "<div>Juniper House has a fully functioning kitchen where students have access to a microwave, fridge, tea and coffee, and a welcoming space to sit and eat.</div>",
						},
						{
							yaw: 0.7076699624232283,
							pitch: 0.11609775172166437,
							title: "Staff office",
							text: "One of four staff offices located in Juniper House.",
						},
					],
				},
				{
					id: "9-621",
					name: "6.2.1",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -2.7618058493888498,
						pitch: 0.31343103592043775,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: 1.1932105465558056,
							pitch: 0.7862126477281564,
							rotation: 0,
							target: "8--620",
						},
						{
							yaw: 2.804961516978838,
							pitch: 0.5378086114727534,
							rotation: 0,
							target: "11-623",
						},
					],
					infoHotspots: [],
				},
				{
					id: "10--621",
					name: "-6.2.1",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -1.2641396079942595,
						pitch: 0.14918531549553293,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: -0.9649303538570244,
							pitch: 0.5337397941893656,
							rotation: 0,
							target: "8--620",
						},
					],
					infoHotspots: [
						{
							yaw: -2.5107942231350275,
							pitch: -0.0782144752321372,
							title: "Kitchen",
							text: "<div>Juniper House has a fully functioning kitchen where students have access to a microwave, fridge, tea and coffee, and a welcoming space to sit and eat.</div>",
						},
					],
				},
				{
					id: "11-623",
					name: "6.2.3",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: 0.16121374086608853,
							pitch: 0.44205308006299937,
							rotation: 0,
							target: "9-621",
						},
						{
							yaw: -3.0366688953860397,
							pitch: 0.576245827243298,
							rotation: 0,
							target: "12-624",
						},
					],
					infoHotspots: [],
				},
				{
					id: "12-624",
					name: "6.2.4",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: 0.17486153906403956,
							pitch: 0.43781903561981217,
							rotation: 0,
							target: "11-623",
						},
						{
							yaw: -1.3927968982682906,
							pitch: 0.6891095423555473,
							rotation: 5.497787143782138,
							target: "13-625",
						},
					],
					infoHotspots: [
						{
							yaw: -2.645618408911302,
							pitch: -0.10808180321188132,
							title: "Macpherson College",
							text: "This is one of the residences on campus where students live during their studies.",
						},
						{
							yaw: -1.5455757335152587,
							pitch: -0.0027077237582489033,
							title: "Elder’s Parking",
							text: "<p style='text-align:justify;'>We have four parking spaces designated for visiting Elders and Knowledge Keepers. One accessible parking space is available, and we also offer a visitor’s parking permit.</p>",
						},
					],
				},
				{
					id: "13-625",
					name: "6.2.5",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: 1.0676528776934777,
						pitch: 0.15281120306903517,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: 2.4337605874004673,
							pitch: 0.49484935283302534,
							rotation: 0,
							target: "14-626",
						},
						{
							yaw: 0.9717934487109936,
							pitch: 0.1993291928050489,
							rotation: 0,
							target: "12-624",
						},
					],
					infoHotspots: [
						{
							yaw: -2.8043547076656807,
							pitch: -0.174048810869337,
							title: "Macpherson College",
							text: "This is one of the residences on campus where students live during their studies.",
						},
						{
							yaw: -1.6445967290669223,
							pitch: 0.005042134773798779,
							title: "Elder’s Parking",
							text: "<p style='text-align:justify;'>We have four parking spaces designated for visiting Elders and Knowledge Keepers. One accessible parking space is available, and we also offer a visitor’s parking permit.</p>",
						},
					],
				},
				{
					id: "14-626",
					name: "Back Exterior",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -0.38580555220552526,
							pitch: 0.4089895771707006,
							rotation: 0,
							target: "13-625",
						},
					],
					infoHotspots: [
						{
							yaw: -2.852269635885671,
							pitch: -0.13469077147456687,
							title: "Macpherson College",
							text: "This is one of the  residences on campus where students live during their studies.",
						},
						{
							yaw: -1.6466476556171994,
							pitch: 0.0029950469241626365,
							title: "Elder’s Parking",
							text: "<p style='text-align:justify;'>We have four parking spaces designated for visiting Elders and Knowledge Keepers. One accessible parking space is available, and we also offer a visitor’s parking permit.</p>",
						},
					],
				},
				{
					id: "15-7",
					name: "Computer Lab",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -3.06865667774197,
							pitch: 0.5480700370961529,
							rotation: 0,
							target: "5-60",
						},
					],
					infoHotspots: [
						{
							yaw: -0.3861154688621191,
							pitch: -0.04834675990387183,
							title: "Computer Lab",
							text: "<div>The computers are connected to Memorial’s LabNet system, and we offer students free printing and photocopying.</div>",
						},
					],
				},
				{
					id: "16--7",
					name: "-7",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -3.052049119304499,
							pitch: 0.48775921116651944,
							rotation: 0,
							target: "6--60",
						},
						{
							yaw: 0.09408719287870859,
							pitch: 0.4938467422562045,
							rotation: 0,
							target: "17--8",
						},
					],
					infoHotspots: [
						{
							yaw: 0.44070346296564544,
							pitch: -0.05228643785330256,
							title: "Washrooms",
							text: "<p style='text-align:justify;'>Juniper House has two single-occupancy washrooms. Both washrooms are gender-inclusive, and one offers enhanced accessibility.</p>",
						},
					],
				},
				{
					id: "17--8",
					name: "-8",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -3.01869381463389,
							pitch: 0.4579316378017264,
							rotation: 0,
							target: "16--7",
						},
						{
							yaw: 0.20360262763808024,
							pitch: 0.5554492193643554,
							rotation: 0,
							target: "18--9",
						},
					],
					infoHotspots: [
						{
							yaw: -1.1675658645359182,
							pitch: 0.026014594195999052,
							title: "Staff office",
							text: "One of four staff offices located in Juniper House.",
						},
						{
							yaw: 2.2839485462960774,
							pitch: 0.07835263939389847,
							title: "Washrooms",
							text: "<p style='text-align:justify;'>Juniper House has two single-occupancy washrooms. Both washrooms are gender-inclusive, and one offers enhanced accessibility.</p>",
						},
					],
				},
				{
					id: "18--9",
					name: "Elders Space",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: -3.0375515321943674,
							pitch: 0.5634265621929408,
							rotation: 0,
							target: "17--8",
						},
						{
							yaw: 0.03261549713515244,
							pitch: 0.5117299057720821,
							rotation: 0,
							target: "19--10",
						},
					],
					infoHotspots: [
						{
							yaw: 1.4414029268169983,
							pitch: 0.05117772187368175,
							title: "Elder’s Space",
							text: "<p style='text-align:justify;'>This room is a designated space for Elders and Knowledge Keepers visiting Juniper House. It includes a computer connected to the printer and seating. Students are also welcome to use this as a quiet space for study.</p>",
						},
						{
							yaw: -0.24923747574838373,
							pitch: 0.01668111015152185,
							title: "Washrooms",
							text: "<p style='text-align:justify;'>Juniper House has two single-occupancy washrooms. Both washrooms are gender-inclusive, and one offers enhanced accessibility.</p>",
						},
					],
				},
				{
					id: "19--10",
					name: "-10",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						pitch: 0,
						yaw: 0,
						fov: 1.5707963267948966,
					},
					linkHotspots: [
						{
							yaw: 3.0067026823221514,
							pitch: 0.50467117071139,
							rotation: 0,
							target: "18--9",
						},
						{
							yaw: -0.24292461409644872,
							pitch: 0.5483551333910608,
							rotation: 5.497787143782138,
							target: "20--11",
						},
					],
					infoHotspots: [
						{
							yaw: -0.8975009998658674,
							pitch: 0.07269880917308136,
							title: "Washrooms",
							text: "<p style='text-align:justify;'>Juniper House has two single-occupancy washrooms. Both washrooms are gender-inclusive, and one offers enhanced accessibility.</p>",
						},
						{
							yaw: 1.8248512431073527,
							pitch: -0.052977005127402776,
							title: "Elder’s Space",
							text: "<p style='text-align:justify;'>This room is a designated space for Elders and Knowledge Keepers visiting Juniper House. It includes a computer connected to the printer and seating. Students are also welcome to use this as a quiet space for study.</p>",
						},
					],
				},
				{
					id: "20--11",
					name: "-11",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: 3.003472667150623,
						pitch: 0.4031859148659436,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: -1.572133923321573,
							pitch: 0.650868143268486,
							rotation: 0,
							target: "19--10",
						},
						{
							yaw: 1.735247609727578,
							pitch: 0.7158299624644044,
							rotation: 0,
							target: "21--12",
						},
					],
					infoHotspots: [
						{
							yaw: 1.8034323263021355,
							pitch: 0.16633234357261273,
							title: "Multimedia Room",
							text: "<div style='text-align: justify;'>This is a flexible space that can act as a meeting room, classroom, seminar room, or activity room. The multimedia room is equipped with easily arranged tables and chairs and SMART Board technology.</div>",
						},
					],
				},
				{
					id: "21--12",
					name: "-12",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -1.6969807178393612,
						pitch: 0.16764348543248708,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: 0.10847229114444623,
							pitch: 0.13103175774953435,
							rotation: 0,
							target: "20--11",
						},
						{
							yaw: -3.0438226562203994,
							pitch: 0.687934859226651,
							rotation: 0,
							target: "22--13",
						},
					],
					infoHotspots: [
						{
							yaw: -1.569093646598919,
							pitch: -0.008970863612546509,
							title: "Staff office",
							text: "One of four staff offices located in Juniper House.",
						},
					],
				},
				{
					id: "22--13",
					name: "Multimedia Room",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: 1.7744610127771026,
						pitch: 0.16407920800524955,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: 2.450712098179112,
							pitch: 0.46949705661467256,
							rotation: 0,
							target: "23--14",
						},
						{
							yaw: -2.1407114211103373,
							pitch: 0.6746041884308358,
							rotation: 0,
							target: "21--12",
						},
					],
					infoHotspots: [
						{
							yaw: 1.6586655861313373,
							pitch: 0.05507717082066854,
							title: "Multimedia Room",
							text: "<div style='text-align: justify;'>This is a flexible space that can act as a meeting room, classroom, seminar room, or activity room. The multimedia room is equipped with easily arranged tables and chairs and SMART Board technology.</div>",
						},
					],
				},
				{
					id: "23--14",
					name: "-14",
					levels: [
						{
							tileSize: 256,
							size: 256,
							fallbackOnly: true,
						},
						{
							tileSize: 512,
							size: 512,
						},
						{
							tileSize: 512,
							size: 1024,
						},
						{
							tileSize: 512,
							size: 2048,
						},
					],
					faceSize: 1344,
					initialViewParameters: {
						yaw: -1.7320256933602476,
						pitch: 0.16562476936108794,
						fov: 1.38217411905719,
					},
					linkHotspots: [
						{
							yaw: 3.0938397899477676,
							pitch: 0.4980682052827259,
							rotation: 0,
							target: "22--13",
						},
					],
					infoHotspots: [
						{
							yaw: -2.2828039108245086,
							pitch: 0.06648970211355376,
							title: "Multimedia Room",
							text: "<div style='text-align: justify;'>This is a flexible space that can act as a meeting room, classroom, seminar room, or activity room. The multimedia room is equipped with easily arranged tables and chairs and SMART Board technology.</div>",
						},
					],
				},
			],
			name: "Juniper House ",
			settings: {
				mouseViewMode: "drag",
				autorotateEnabled: true,
				fullscreenButton: true,
				viewControlButtons: true,
			},
		},
	],
};
