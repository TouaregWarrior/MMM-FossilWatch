// Readable common group names, not literal translations or species identifications.
// Illustrations are representative only. Facts describe the entire group.
const illustrated={
 Bivalvia:['Bivalve (clam or mussel)','bivalve','Two hinged shells protect the soft body, as in clams and mussels.'],
 Gastropoda:['Gastropod (snail)','gastropod','Many members of this diverse group have a coiled shell.'],
 Scaphopoda:['Tusk shell','tusk-shell','A burrowing marine mollusc with a curved, hollow shell open at both ends.'],
 Trilobita:['Trilobite','trilobite','An extinct marine arthropod with a segmented outer skeleton.'],
 Crinoidea:['Sea lily (crinoid)','crinoid','An animal related to starfish, with feathery arms used to gather food.'],
 Echinoidea:['Sea urchin','echinoid','Its rigid skeleton can survive as a fossil after the spines are lost.'],
 Brachiopoda:['Brachiopod (lamp shell)','brachiopod','A marine filter feeder protected by two shells, often of unequal size.'],
 Bryozoa:['Bryozoan (moss animal)','bryozoan','Tiny aquatic animals lived together in colonies, sometimes resembling lace or twigs.'],
 Ammonitida:['Ammonite','ammonite','An extinct marine mollusc whose chambered shell was often coiled.'],
 Belemnitida:['Belemnite','belemnite','A squid-like marine animal whose hard internal skeleton often fossilised.'],
 Rugosa:['Horn coral','coral','Many solitary members grew a cup-shaped skeleton with radiating partitions.'],
 Polypodiopsida:['Fern','fern','Ferns reproduce by spores; their delicate fronds can leave impressions in rock.'],
 Pteridospermophyta:['Seed fern','fern','These extinct plants resembled ferns but reproduced using seeds.'],
 Insecta:['Insect','insect','Insects have six legs; some fossils preserve fine impressions of wings.'],
 Osteichthyes:['Bony fish','bony-fish','Bony fishes have skeletons that contain true bone.'],
 Actinopterygii:['Ray-finned fish','bony-fish','Their fins are supported by slender rays.'],
 Chondrichthyes:['Cartilaginous fish','shark-tooth','Sharks and rays belong to this group; mineralised teeth can survive as fossils.'],
 Mammalia:['Mammal','mammal','Fossil teeth can help reveal how extinct mammals fed.'],
 Plesiosauria:['Plesiosaur','plesiosaur','These marine reptiles swam with four large flippers.'],
 Ichthyosauria:['Ichthyosaur','ichthyosaur','These extinct marine reptiles evolved streamlined, fish-like bodies.'],
 Pterosauria:['Pterosaur','pterosaur','Flying reptiles supported their wing membranes with an elongated finger.'],
 Ornithischia:['Ornithischian dinosaur','ornithischian','This diverse group includes horned, armoured and plated dinosaurs.'],
 Saurischia:['Saurischian dinosaur','dinosaur','This dinosaur group includes theropods and sauropods.'],
 Theropoda:['Theropod dinosaur','dinosaur','Many theropods walked on two legs; birds belong to this lineage.'],
 Sauropoda:['Sauropod dinosaur',undefined,'These herbivorous dinosaurs had long necks and tails.'],
 Foraminifera:['Foraminifer (single-celled organism)','foraminifer','Many build tiny shells that preserve clues to ancient environments.'],
 Conodonta:['Conodont','conodont','Their tiny mineralised tooth-like elements are useful for dating ancient rocks.'],
 Ostracoda:['Ostracod (seed shrimp)','ostracod','These small crustaceans are enclosed in a two-part shell.'],
 Porifera:['Sponge','sponge','These animals filter water through a network of pores.'],
 Angiospermae:['Flowering plant','flowering-plant','Their flowers produce seeds enclosed within fruits.'],
 Testudines:['Turtle','turtle','Their ribs and vertebrae contribute to the structure of the shell.'],
 Amphibia:['Amphibian','amphibian','Many amphibians depend on moist environments for reproduction.'],
 Aves:['Bird','bird','Birds descended from a lineage of feathered dinosaurs.'],
 Scleractinia:['Stony coral','stony-coral','Stony corals build mineral skeletons that can be preserved in rock.'],
 Decapoda:['Decapod (crab, lobster or shrimp)','decapod','Members of this group have five pairs of walking legs.'],
 Goniatitida:['Goniatite','goniatite','The shape of the shell sutures helps distinguish these ancient cephalopods.'],
 Graptoloidea:['Graptolite','graptolite','These colonial marine animals often left dark, branching marks on shale.'],
 Thelodonti:['Thelodont (jawless fish)','thelodont','Their bodies were covered in minute scales, often the only preserved remains.'],
 Squamata:['Squamate (lizards and snakes)','squamate','This diverse reptile group includes lizards, snakes and worm lizards.'],
 Nautilida:['Nautiloid','nautiloid','Gas and fluid in the shell chambers help control buoyancy.'],
 Orthocerida:['Orthocerid (straight-shelled nautiloid)','orthocerid','Their long shells were divided into chambers.'],
 Favositida:['Tabulate coral','tabulate-coral','Many formed colonies of tightly packed, tube-like coral skeletons.'],
 Coniferales:['Conifer','conifer','Conifer fossils include needles, shoots, cones and wood.'],
 Scorpiones:['Scorpion','scorpion','Scorpions are arachnids with a segmented tail and grasping pincers.'],
 Barnacle:['Barnacle','barnacle','Barnacles are crustaceans with hard protective plates in many groups.'],
 Bennettitales:['Bennettitalean (extinct seed plant)','bennettitale','These extinct plants often had foliage resembling that of cycads.'],
 Trigonotarbida:['Trigonotarbid (extinct arachnid)','trigonotarbid','These ancient land animals had spider-like bodies with segmented abdomens.'],
 Hyolithida:['Hyolith','hyolith','These marine fossils have a cone-shaped shell with a lid.'],
 Xiphosura:['Horseshoe crab','horseshoe-crab','Despite their name, they are closer to spiders than to true crabs.'],
 Placodermi:['Placoderm (armoured fish)','placoderm','Bony plates protected the head and front of the body in many species.'],
 Acanthodii:['Acanthodian (spiny fish)','acanthodian','These ancient fishes had small scales and prominent fin spines.'],
 Asteroidea:['Starfish','starfish','Their skeletons often fall apart after death, making complete fossils uncommon.'],
 Ophiuroidea:['Brittle star','brittle-star','Their long, slender arms extend from a distinct central disc.'],
 HorsetailOrder:['Horsetail','horsetail','Fossil horsetails preserve distinctive jointed stems.'],
 GinkgoOrder:['Ginkgo','ginkgo','Fan-shaped fossil leaves are characteristic of many ginkgo relatives.'],
 Cycadopsida:['Cycad','cycad','Cycads were diverse during the age of dinosaurs and still have living relatives.'],
 Thalattosuchia:['Marine crocodile relative','thalattosuchian','These extinct crocodile relatives adapted to life in Jurassic and Early Cretaceous seas.'],
 Microconchida:['Microconchid (tube-dwelling animal)','microconchid','These small marine animals built mineral tubes, often coiled.'],
 TubulitesPermianus:['Tubular fossil (possibly alga)','tubular-fossil','These tube-shaped fossils have historically been interpreted as worm tubes or algal remains.'],
 ChondritesTrace:['Trace fossil (branching burrows)','chondrites','Branching tunnels preserve evidence of activity in ancient sediment rather than an animal body.']
};
const plain={
 Cephalopoda:['Cephalopod','A group of molluscs including squid, octopuses and nautiluses.'],
 Equisetopsida:['Land plant'],
 Ginkgoopsida:['Seed plant'],
 Pinopsida:['Seed plant'],
 Pteraspidomorpha:['Armoured jawless fish'],
 Osteostraci:['Osteostracan (armoured jawless fish)'],
 Holothuroidea:['Sea cucumber'],
 Pterobranchia:['Pterobranch (colonial marine animal)'],
 Xiphosura:['Horseshoe crab'],
 Thecostraca:['Crustacean (thecostracan)'],
 Rhodophyceae:['Red alga'],
 Chlorophyceae:['Green alga'],
 Myriapoda:['Myriapod (centipede or millipede relative)'],
 Polychaeta:['Bristle worm'],
 Eurypterida:['Eurypterid (sea scorpion)'],
 Lycopodiopsida:['Clubmoss relative'],
 Anthozoa:['Coral relative','A group of marine animals that includes corals and sea anemones.'],
 Insecta:['Insect'], Reptilia:['Reptile'], Mammalia:['Mammal'], Aves:['Bird'],
 Chondrichthyes:['Cartilaginous fish'], Osteichthyes:['Bony fish'], Actinopterygii:['Ray-finned fish'],
 Conodonta:['Conodont'], Ostracoda:['Ostracod (seed shrimp)'], Arachnida:['Arachnid'],
 Ornithischia:['Ornithischian dinosaur'], Saurischia:['Saurischian dinosaur'],
 Amphibia:['Amphibian'], Malacostraca:['Crustacean'], Porifera:['Sponge'],
 Foraminifera:['Foraminifer (single-celled organism)'], Angiospermae:['Flowering plant'],
 Gymnospermae:['Seed plant'], Pteridophyta:['Fern or fern relative'], Annelida:['Segmented worm'],
 Mollusca:['Mollusc'], Echinodermata:['Echinoderm'], Arthropoda:['Arthropod'],
 Chordata:['Chordate'], Cnidaria:['Cnidarian']
};
// Strict, sourced name matches refine missing or broad classifications. Do not
// guess from substrings, loose matches, or a species epithet alone.
const nameKeys = new Map([
 ['thalattosuchia','Thalattosuchia'],
 ['punctaconchus midfordensis','Microconchida'],
 ['tubulites permianus','TubulitesPermianus'],
 ['chondrites','ChondritesTrace'],
 ['chondrites intricatus','ChondritesTrace'],
 ['chondrites targionii','ChondritesTrace']
]);
function profile(cls,phylum,order,name){
 const verified=nameKeys.get(typeof name==='string'?name.trim().replace(/\s+/g,' ').toLowerCase():'');

 let key=cls;
 if(['Ammonitida','Phylloceratida'].includes(order))key='Ammonitida';
 else if(order==='Belemnitida')key='Belemnitida';
 else if(['Thalattosuchia','Microconchida','Plesiosauria','Ichthyosauria','Pterosauria','Testudines','Theropoda','Sauropoda','Ornithischia','Scleractinia','Decapoda','Goniatitida','Graptoloidea','Squamata','Nautilida','Orthocerida','Coniferales','Scorpiones','Bennettitales','Trigonotarbida','Hyolithida'].includes(order))key=order;
 else if(['Favositida','Auloporida','Tabulata'].includes(order))key='Favositida';
 else if(['Scalpellomorpha','Calanticomorpha','Verrucomorpha','Pollicipomorpha'].includes(order))key='Barnacle';
 else if(['Pinales','Coniferae','Cupressales'].includes(order))key='Coniferales';
 else if(order==='Cycadales')key='Cycadopsida';
 else if(order==='Ginkgoales')key='GinkgoOrder';
 else if(['Equisetales','Calamitales'].includes(order))key='HorsetailOrder';
 else if(order==='Xiphosurida')key='Xiphosura';
 else if(order==='Eurypterida')key='Eurypterida';
 else if(cls==='Pteridopsida')key='Polypodiopsida';
 else if(cls==='Anthozoa'&&['Rugosa','Stauriida','Cystiphyllida'].includes(order))key='Rugosa';
 else if(phylum==='Brachiopoda'||cls==='Rhynchonellata'||cls==='Strophomenata'||cls==='Lingulata')key='Brachiopoda';
 else if(phylum==='Bryozoa'||cls==='Stenolaemata')key='Bryozoa';
 else if(['Pteridospermophyta','Foraminifera','Porifera','Angiospermae'].includes(phylum))key=phylum;
 const item=Object.hasOwn(illustrated,key)?illustrated[key]:(verified?illustrated[verified]:null);
 if(item)return {type:item[0],commonName:item[0],illustration:item[1],fact:item[2]};
 const other=Object.hasOwn(plain,key)?plain[key]:Object.hasOwn(plain,phylum)?plain[phylum]:null;
 if(other)return {type:other[0],commonName:other[0],fact:other[1]};
 // Do not invent a label or image for records without a recognised classification.
 const classification=[cls,phylum].find(v=>v&&!/^NO_.*_SPECIFIED$/i.test(v))||'';
 return {type:classification,commonName:null};
}
module.exports={profile,illustrated};
