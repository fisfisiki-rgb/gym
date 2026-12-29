'use strict';

// Who serves in the camp. `from` is the rank at which a person joins. Looks are read by army-model.js.
const ArmyCast = (() => {
  const people = [
    {id:'morel', from:0, name:'Baptiste Morel', short:'Morel', role:'Başçavuş', mood:'stern', look:{skin:'#c98d66', hair:'#6e655c', eyes:'#4a5a66', beard:'big', burns:true, cut:'short', brows:1.35, hat:'shako', plume:'#b3342a', coat:'#2b426f', collar:'#9d3027', facing:'#efe8d6', epaulettes:'#b3342a', fringe:'wool', belts:true, sabre:true, girth:1.10, medals:1, face:{jaw:.8,age:.85,brow:.9,nose:1.12,noseWide:1.12,cheek:.6,stubble:.35}},
      pose:{l:[-.235,.90,.10], r:[.22,.93,.12], lGrip:1, rGrip:1}},
    {id:'luc', from:0, name:'Luc Fournier', short:'Luc', role:'Trampetçi', mood:'warm', tall:.90, headSize:1.16, look:{skin:'#e2b08c', hair:'#a3612f', eyes:'#3f7050', cut:'curly', brows:.8, eyeSize:1.13, hat:'cap', hatColor:'#2b426f', band:'#9d3027', coat:'#33507f', collar:'#c79a35', facing:'#a7362c', cuffs:'#c79a35', belts:'#f2ecdc', drum:'#2f4f80', face:{nose:.78,noseWide:.9,jaw:-.25,cheek:.2,fat:.35,lips:1.1}},
      pose:{r:[.14,1.06,.36], l:[-.17,1.06,.36], rGrip:1, lGrip:1}, props:[['drum',[-.02,.80,.30],[.28,0,.08]],['stick','r',[.5,-.5,0]],['stick','l',[.5,.5,0]]]},
    {id:'dupin', from:0, name:'Antoine Dupin', short:'Dupin', role:'Er', mood:'sly', look:{skin:'#d3a07a', hair:'#4b3423', eyes:'#6b5a2f', cut:'short', brows:1, browTilt:.05, hat:'forage', band:'#9d3027', coat:'#5f6470', collar:'#7d818c', front:'closed', cuffs:'#5f6470', scarf:'#8d3b30', legs:'#8f8877', belts:'#e6dfcb', face:{nose:1.3,noseWide:.85,jaw:-.45,chin:.5,cheek:.7,stubble:.75,lips:.8}},
      pose:{l:[-.15,1.10,.26], r:[.24,.94,.08], lGrip:1, free:'r'}, props:[['musket','l','up']]},
    {id:'margot', from:1, name:'Margot Lenoir', short:'Margot', role:'Kantinci', mood:'warm', tall:.95, look:{skin:'#dba27d', hair:'#7b3f22', eyes:'#3b6b58', cut:'bun', brows:.75, eyeSize:1.1, paint:'#b04a42', hat:'scarf', hatColor:'#a5352b', coat:'#2b426f', collar:'#a7362c', facing:'#efe8d6', front:'closed', dress:'#7a2f2a', apron:'#efe6d2', scarf:'#e8dfc6', keg:true, girth:1.05, face:{nose:.82,noseWide:.92,jaw:-.2,fat:.55,cheek:.45,lips:1.5}},
      pose:{r:[.12,1.12,.30], l:[-.21,.99,.10], rGrip:1, lPole:[-1,.1,-.4], free:'l'}, props:[['cup','r',[-.35,0,1.57]]]},
    {id:'renaud', from:2, name:'Émile Renaud', short:'Doktor Renaud', role:'Bölük cerrahı', mood:'calm', look:{skin:'#dcb08d', hair:'#8a8378', eyes:'#4c6a86', cut:'thin', burns:true, brows:.9, glasses:true, coat:'#24384f', collar:'#7c2438', cuffs:'#7c2438', facing:'#24384f', front:'closed', vest:'#7c2438', scarf:'#f7f2e6', long:true, legs:'#24384f', face:{nose:1.18,noseWide:.9,jaw:-.3,age:.6,cheek:.65,lips:.75}},
      pose:{l:[-.07,1.10,.27], r:[.17,1.08,.28], free:'r'}, props:[['book','l',[-.7,.35,-1.2]]]},
    {id:'petit', from:3, name:'Gaspard Petit', short:'Petit', role:'Levazım subayı', mood:'worry', tall:.93, look:{skin:'#e0aa86', hair:'#3a2c22', eyes:'#4a3a28', cut:'thin', brows:.8, browTilt:-.06, coat:'#3c5746', collar:'#c79a35', cuffs:'#c79a35', facing:'#e9dfc6', girth:1.28, hat:'bicorne', trim:'#cfcabb', face:{nose:.95,noseWide:1.25,fat:1.35,jaw:.5,cheek:.2,lips:.9}},
      pose:{l:[-.10,1.10,.33], r:[.16,1.12,.32], free:'r'}, props:[['paper','l',[-.55,.3,-1.2]]]},
    {id:'valcourt', from:4, name:'Henri de Valcourt', short:'Valcourt', role:'Kurmay subayı', mood:'proud', tall:1.02, look:{skin:'#e3b896', hair:'#1f1a18', eyes:'#53748e', cut:'queue', burns:true, brows:.95, browTilt:.08, hat:'bicorne', trim:'#d8a93f', plume:'#2f4f80', coat:'#1f3157', collar:'#1f3157', facing:'#e6b94f', vest:'#f3ecdb', epaulettes:'#e0b04e', ribbon:null, boots:'#121214', legs:'#f3ecdb', sash:'#c43c30', face:{nose:1.15,noseWide:.78,jaw:-.1,chin:.8,cheek:.9,lips:.8}},
      pose:{r:[.05,1.22,.155], l:[-.12,.98,-.20], rGrip:0, lPole:[-1,.0,.1], free:'l'}},
    {id:'etienne', from:5, name:'Étienne Garnier', short:'Étienne', role:'Alay sancaktarı', mood:'sad', tall:1.03, look:{skin:'#cf9771', hair:'#20180f', eyes:'#3d2c1b', beard:'moustache', cut:'short', burns:true, brows:1.2, hat:'shako', plume:'#e8e2d0', coat:'#2b426f', collar:'#e2b13c', facing:'#efe8d6', epaulettes:'#e0b04e', belts:true, sabre:true, medals:2, gloves:'#efe8d6', face:{nose:1.05,jaw:.55,brow:.7,cheek:.5,chin:.5}},
      pose:{r:[.20,1.14,.24], l:[-.22,.92,.08], rGrip:1, free:'l'}, props:[['standard','r','up']]},
    {id:'armand', from:6, name:'Armand Lassalle', short:'Armand', role:'Süvari albayı', mood:'joy', tall:1.04, look:{skin:'#c98f68', hair:'#8c4a1e', eyes:'#2f6f7e', beard:'big', cut:'curly', burns:true, brows:1.15, browLift:.001, hat:'busby', hatColor:'#33241a', band:'#a7362c', plume:'#f3efe3', coat:'#a7362c', collar:'#1f3f63', cuffs:'#1f3f63', front:'closed', buttons:false, braid:'#e6bd58', legs:'#2b426f', cape:'#1f3f63', lining:'#5a4634', capeLong:.62, sabre:true, sash:'#e2c06a', face:{nose:1.1,jaw:.65,chin:.8,cheek:.8,lips:1}},
      pose:{l:[-.205,.99,.09], r:[.25,.97,.10], lGrip:1, rPole:[1,0,-.3], free:'r'}},
    {id:'lambert', from:7, name:'Hugo Lambert', short:'Lambert', role:'Topçu binbaşısı', mood:'stern', look:{skin:'#ba7f58', hair:'#2a211b', eyes:'#40362c', beard:'full', cut:'short', brows:1.3, hat:'shako', plume:'#b3342a', trim:'#b3342a', cord:'#b3342a', coat:'#1e2b47', collar:'#1e2b47', facing:'#1e2b47', vest:'#1e2b47', legs:'#1e2b47', cuffs:'#b3342a', epaulettes:'#b3342a', fringe:'wool', girth:1.12, face:{nose:1.2,noseWide:1.2,jaw:.9,brow:1,cheek:.4}},
      pose:{r:[.13,1.08,.28], l:[-.12,.98,-.2], rGrip:1, lPole:[-1,0,.1], free:'r'}, props:[['spyglass','r',[0,1.2,0]]]},
    {id:'sylvie', from:8, name:'Sylvie Arnaud', short:'Sylvie', role:'Haberalma subayı', mood:'sly', tall:.97, look:{skin:'#dfae8d', hair:'#17120f', eyes:'#5f8a62', cut:'bun', brows:.85, browTilt:.07, eyeSize:1.08, paint:'#a33f42', hat:'hood', hatColor:'#2a3a36', coat:'#3a3340', collar:'#3a3340', front:'closed', legs:'#2b2a2e', cape:'#2a3a36', lining:'#5e2c34', wrap:true, capeLong:1.18, scarf:'#cfc7b4', face:{nose:.9,noseWide:.8,jaw:-.4,cheek:.95,chin:.2,lips:1.4}},
      pose:{r:[.08,1.10,.26], l:[-.10,1.02,.24], free:'r'}},
    {id:'krause', from:9, name:'Leopold von Krause', short:'Krause', role:'Esir düşman generali', mood:'proud', tall:1.05, look:{skin:'#e6bd9e', hair:'#d8d3c8', eyes:'#5d86a5', beard:'moustache', cut:'queue', burns:true, brows:1, browColor:'#a9a294', hat:'bicorne', hatColor:'#17181c', trim:'#d8a93f', plume:'#3f7a4e', coat:'#ebe6d8', collar:'#a7362c', cuffs:'#a7362c', facing:'#a7362c', vest:'#ebe6d8', legs:'#a7362c', sash:'#e0b04e', medals:3, face:{nose:1.2,noseWide:.85,age:.8,cheek:.9,jaw:.1,chin:.5,lips:.7}},
      pose:{r:[.07,1.0,-.20], l:[-.07,1.0,-.20], rPole:[1,0,.1], lPole:[-1,0,.1], free:'r'}},
    {id:'jacques', from:10, name:'Jacques Roux', short:'İhtiyar Jacques', role:'Muhafız onbaşısı', mood:'stern', tall:1.06, look:{skin:'#bd8159', hair:'#b9b3a8', eyes:'#55606a', beard:'big', burns:true, cut:'queue', brows:1.6, hat:'bearskin', hatColor:'#241a14', plume:'#b3342a', coat:'#22365f', collar:'#22365f', facing:'#f1ead9', cuffs:'#b3342a', epaulettes:'#b3342a', fringe:'wool', belts:true, sabre:true, medals:2, pack:true, girth:1.06, face:{nose:1.25,noseWide:1.2,age:1.1,jaw:.8,brow:1,cheek:.7}},
      pose:{l:[-.17,1.08,.22], r:[.09,1.25,.30], lGrip:1, rGrip:1, free:'r'}, props:[['musket','l','up'],['pipe','r',[-.2,-.6,0]]]}
  ];
  // Faces for the soldiers who sit by the fire for a day.
  const coat = {coat:'#2b426f', facing:'#efe8d6', collar:'#9d3027', belts:true};
  const soldiers = [
    {...coat, skin:'#d9a37c', hair:'#3a2a1e', eyes:'#5a4530', hat:'shako', plume:'#3f7a4e', face:{nose:1, stubble:.4}},
    {...coat, skin:'#e6b896', hair:'#c59250', eyes:'#5b86a3', cut:'curly', hat:'forage', band:'#9d3027', brows:.8, face:{nose:.85, jaw:-.3, lips:1.1}},
    {...coat, skin:'#8a5a3c', hair:'#17110d', eyes:'#33241a', cut:'short', beard:'moustache', hat:'shako', plume:'#e2b13c', collar:'#e2b13c', face:{nose:.95, noseWide:1.35, lips:1.4, jaw:.4}},
    {...coat, skin:'#cf9368', hair:'#5c3a22', eyes:'#446b52', cut:'queue', burns:true, coat:'#5f6470', front:'closed', collar:'#7d818c', cuffs:'#5f6470', hat:'forage', band:'#2b426f', face:{nose:1.2, cheek:.7, stubble:.7}},
    {...coat, skin:'#e0ae8a', hair:'#8d3f1c', eyes:'#4c7a86', beard:'full', cut:'short', hat:'shako', plume:'#b3342a', girth:1.08, face:{nose:1.1, jaw:.6}},
    {...coat, skin:'#b67a52', hair:'#221811', eyes:'#3b2c1e', cut:'curly', burns:true, collar:'#3f7a4e', hat:'shako', plume:'#3f7a4e', face:{nose:1.15, chin:.6, stubble:.5}},
    {...coat, skin:'#dca685', hair:'#6b6259', eyes:'#5a6874', cut:'thin', beard:'moustache', scarf:'#8d3b30', face:{nose:1.1, age:.8, cheek:.5}},
    {...coat, skin:'#e9c0a0', hair:'#d5b36c', eyes:'#5f93b0', cut:'short', glasses:true, coat:'#3c5746', front:'closed', collar:'#c79a35', cuffs:'#c79a35', hat:'forage', band:'#c79a35', face:{nose:.9, jaw:-.2}}
  ];
  return {people, soldiers};
})();
if (typeof module !== 'undefined') module.exports = ArmyCast;
