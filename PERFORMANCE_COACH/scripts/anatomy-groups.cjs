// Muskelgrupper i appen og hvilke BodyParts3D-deler som hører til hver.
// Rekkefølgen betyr noe: første treff vinner.
module.exports = [
  ['skip', /papillary|colon|vein|artery|vesicle|colliculus|retinaculum|heart|ventricle|intercostal|levator ani|sphincter|coccygeus|diaphragm|tongue|pharyn|laryn|palat|uvula|ocular|rectus (superior|inferior|medialis|lateralis)$|^(superior|inferior) oblique$|stapedius|tensor tympani|tensor veli|arytenoid|thyro|crico|hyoid|longus colli|longus capitis|rectus capitis|intertransvers|rotatores|interspinal|levatores costarum|subcostal|transversus thoracis|membrane|ligament|disk|vertebra|bone|lobe|gyrus|cartilage|transversus abdominis|internal oblique|vastus intermedius|pectoralis minor|multifidus|gluteus minimus|obturator|gemellus|quadratus femoris|adductor brevis|adductor minimus|tibialis posterior|subscapularis|digitorum profundus|supinator|pronator quadratus|popliteus|spinalis|semispinalis (thoracis|cervicis)|rotator|serratus posterior|splenius cervicis|quadratus lumborum|coracobrachialis|flexor pollicis longus|psoas|iliacus/],
  ['hand', /of (right|left) hand|lumbricals of|interossei of (right|left) hand|opponens pollicis|abductor pollicis brevis|flexor pollicis brevis|adductor pollicis/],
  ['foot', /foot|hallucis brevis|adductor hallucis|abductor hallucis|flexor digitorum brevis|flexor accessorius|extensor digitorum brevis|flexor hallucis brevis/],
  ['face', /masseter|temporalis|pterygoid|orbicularis|zygomatic|buccinator|frontalis|occipitalis|nasalis|mentalis|depressor|levator labii|risorius|corrugator|procerus|auricular|digastric/],
  ['shoulders', /deltoid|descending part of .*trapezius|supraspinatus|infraspinatus|teres minor|sternocleidomastoid|semispinalis capitis|splenius|levator scapulae|scalene|subscapularis|platysma/],
  ['chest', /pectoralis/],
  ['back', /latissimus|rhomboid|trapezius|teres major|serratus posterior|iliocostalis|longissimus|spinalis|multifidus|quadratus lumborum|semispinalis/],
  ['core', /rectus abdominis|external oblique|internal oblique|transversus abdominis|pyramidalis|serratus anterior|cremaster/],
  ['arms', /biceps brachii|triceps|brachialis|coracobrachialis|anconeus/],
  ['fore', /brachioradialis|carpi|digitorum superficialis|digitorum profundus|extensor digitorum$|extensor digitorum (?!longus|brevis)|right extensor digitorum$|left extensor digitorum$|pronator|supinator|palmaris|pollicis|indicis|digiti minimi(?! brevis of .* foot)|of (right|left) hand|lumbrical|interosse/],
  ['glutes', /gluteus|tensor fasciae latae|piriformis|gemellus|obturator|quadratus femoris/],
  ['quads', /rectus femoris|vastus|sartorius|articularis genus/],
  ['adductors', /adductor (longus|brevis|magnus|minimus)|gracilis|pectineus/],
  ['hams', /biceps femoris|semitendinosus|semimembranosus/],
  ['calves', /gastrocnemius|soleus|plantaris|tibialis|fibularis|peroneus|extensor digitorum longus|extensor hallucis longus|flexor digitorum longus|flexor hallucis longus|popliteus/],
  ['other', /psoas|iliacus|iliopsoas|hallucis|of (right|left) foot|flexor digitorum brevis|flexor accessorius|quadratus plantae|abductor|extensor digitorum brevis|masseter|temporalis|pterygoid|orbicularis|zygomatic|buccinator|frontalis|occipit|nasalis|mentalis|depressor|levator labii|risorius|corrugator|procerus|auricular|digastric|stylohyoid|mylohyoid|geniohyoid|omohyoid|sternohyoid|muscle/],
];
