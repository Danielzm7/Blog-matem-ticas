/* Datos de la portada de Ciencias naturales (mundos, tarjetas agrupadas, retos, guía para familias y docentes).
   Los juegos viven en ciencias/catalogo.js y ciencias/datos/<id>.json; aquí solo se agrupan y se describen. */
window.NAT_PORTADA = {
"MUNDOS": [
{
"id": "cuerpo",
"n": "Mi cuerpo",
"corto": "Cuerpo",
"col": "rose",
"d": "Sentidos, órganos, huesos y alimentación sana.",
"tiles": [
"🧠",
"❤️",
"🦴"
]
},
{
"id": "animales",
"n": "Animales",
"corto": "Animales",
"col": "sun",
"d": "Dónde viven, cómo son y cómo crecen.",
"tiles": [
"🐟",
"🦋",
"🐘"
]
},
{
"id": "plantas",
"n": "Plantas",
"corto": "Plantas",
"col": "mint",
"d": "Partes, ciclo de vida y lo que necesitan para crecer.",
"tiles": [
"🌱",
"🌻",
"🍎"
]
},
{
"id": "materia",
"n": "Materia y energía",
"corto": "Materia",
"col": "sky",
"d": "Sólidos, líquidos, gases y fuentes de energía.",
"tiles": [
"🧊",
"💧",
"⚡"
]
},
{
"id": "tierra",
"n": "Tierra y espacio",
"corto": "Espacio",
"col": "lilac",
"d": "Agua, clima, planetas y estrellas.",
"tiles": [
"🪐",
"🌧️",
"🌍"
]
},
{
"id": "planeta",
"n": "Cuidamos el planeta",
"corto": "Planeta",
"col": "pink",
"d": "Reciclaje, seres vivos y ecosistemas.",
"tiles": [
"♻️",
"🌳",
"🌎"
]
}
],
"HABS": [
[
"cuerpo",
"Cuerpo humano"
],
[
"seres",
"Seres vivos"
],
[
"materia",
"Materia y energía"
],
[
"tierra",
"Tierra y espacio"
],
[
"ambiente",
"Ambiente"
]
],
"TARJETAS": [
{
"id": "sentidos",
"t": "Los cinco sentidos",
"m": "cuerpo",
"h": "cuerpo",
"ap": "relacionar cada sentido con su órgano",
"d": "Ojos, oídos, nariz, lengua y piel.",
"tm": "4 min",
"tiles": [
"👁️",
"👂",
"👃"
],
"ic": "lupa",
"v": [
[
"diagrama-sentidos",
"Diagrama de la cara"
],
[
"memoria-sentidos",
"Memoria"
],
[
"quiz-sentidos",
"Preguntas"
]
]
},
{
"id": "organos",
"t": "Por dentro del cuerpo",
"m": "cuerpo",
"h": "cuerpo",
"ap": "conocer órganos, huesos y músculos",
"d": "Corazón, pulmones, cerebro y esqueleto.",
"tm": "5 min",
"tiles": [
"❤️",
"🫁",
"🦴"
],
"ic": "check",
"v": [
[
"quiz-cuerpo-1",
"Órganos (1º y 2º)"
],
[
"quiz-cuerpo-2",
"Huesos y músculos (4º y 5º)"
]
]
},
{
"id": "comida",
"t": "Comida sana",
"m": "cuerpo",
"h": "cuerpo",
"ap": "elegir alimentos que nos cuidan",
"d": "Qué comer todos los días y qué de vez en cuando.",
"tm": "4 min",
"tiles": [
"🥦",
"🍎",
"🥛"
],
"ic": "balanza",
"v": [
[
"grupos-comida-1",
"Todos los días o de vez en cuando"
],
[
"grupos-comida-2",
"Los grupos de alimentos"
]
]
},
{
"id": "donde-viven",
"t": "¿Dónde viven los animales?",
"m": "animales",
"h": "seres",
"ap": "clasificar animales según su hábitat",
"d": "Agua, aire o tierra: cada uno tiene su casa.",
"tm": "4 min",
"tiles": [
"🐟",
"🦅",
"🐄"
],
"ic": "huella",
"v": [
[
"grupos-donde-viven",
"Agua, aire o tierra"
],
[
"une-animal-habitat",
"Une con su casa"
],
[
"atrapa-donde-viven",
"Atrapa la respuesta"
]
]
},
{
"id": "vertebrados",
"t": "Vertebrados e invertebrados",
"m": "animales",
"h": "seres",
"ap": "distinguir animales con y sin huesos",
"d": "¿Tiene huesos por dentro o no?",
"tm": "5 min",
"tiles": [
"🐕",
"🦋",
"🐙"
],
"ic": "lupa",
"v": [
[
"acertijo-vertebrados",
"Acertijo de grupos"
],
[
"grupos-vertebrados",
"Ordena por grupo"
],
[
"completa-vertebrados",
"Completa la oración"
],
[
"atrapa-vertebrados",
"Atrapa la respuesta"
]
]
},
{
"id": "crias",
"t": "La cría y su mamá",
"m": "animales",
"h": "seres",
"ap": "relacionar animales con sus crías",
"d": "Ternero, cordero, pollito y más.",
"tm": "3 min",
"tiles": [
"🐄",
"🐑",
"🐣"
],
"ic": "cartas",
"v": [
[
"pareja-crias",
"¿Quién es su mamá?"
],
[
"memoria-crias",
"Memoria de parejas"
]
]
},
{
"id": "mariposa",
"t": "La mariposa",
"m": "animales",
"h": "seres",
"ap": "ordenar la metamorfosis",
"d": "Del huevo a la mariposa, paso a paso.",
"tm": "3 min",
"tiles": [
"🥚",
"🐛",
"🦋"
],
"ic": "flechas",
"v": [
[
"secuencia-mariposa",
"Orden correcto"
]
]
},
{
"id": "animal-oculto",
"t": "Animal oculto",
"m": "animales",
"h": "seres",
"ap": "razonar con pistas",
"d": "Abre casillas y adivina qué animal es.",
"tm": "5 min",
"tiles": [
"🐋",
"🐘",
"🐢"
],
"ic": "lupa",
"v": [
[
"pareja-sombras-selva",
"Sombras de la selva"
],
[
"acertijo-animal",
"Descubre el animal"
]
]
},
{
"id": "seres-ahorcado",
"t": "Ahorcado de seres vivos",
"m": "animales",
"h": "seres",
"ap": "escribir nombres de seres vivos",
"d": "Adivina el ser vivo antes de que revienten los globos.",
"tm": "4 min",
"tiles": [
"🎈",
"🐝",
"🌿"
],
"ic": "globo",
"v": [
[
"ahorcado-naturales",
"Ahorcado con globos"
]
]
},
{
"id": "partes-planta",
"t": "Partes de la planta",
"m": "plantas",
"h": "seres",
"ap": "nombrar las partes de una planta y de un árbol",
"d": "Flor, hoja, tallo, raíz y más.",
"tm": "5 min",
"tiles": [
"🌸",
"🌿",
"🌳"
],
"ic": "lupa",
"v": [
[
"acertijo-partes-planta",
"Acertijo de partes"
],
[
"diagrama-planta",
"Diagrama de la planta"
],
[
"anagrama-arbol",
"Anagrama: partes del árbol"
]
]
},
{
"id": "ciclo-planta",
"t": "De semilla a fruto",
"m": "plantas",
"h": "seres",
"ap": "ordenar el ciclo de vida de una planta",
"d": "Semilla, brote, planta, flor y fruto.",
"tm": "3 min",
"tiles": [
"🌰",
"🌱",
"🍎"
],
"ic": "flechas",
"v": [
[
"secuencia-planta-1",
"De semilla a flor (1º y 2º)"
],
[
"secuencia-planta-2",
"Ciclo completo (3º a 5º)"
]
]
},
{
"id": "necesita-planta",
"t": "Lo que necesita una planta",
"m": "plantas",
"h": "seres",
"ap": "explicar cómo viven y se reproducen las plantas",
"d": "Agua, luz, aire, fotosíntesis y polinización.",
"tm": "5 min",
"tiles": [
"☀️",
"💧",
"🌻"
],
"ic": "check",
"v": [
[
"quiz-plantas-1",
"Preguntas (1º y 2º)"
],
[
"completa-plantas",
"Completa la oración"
],
[
"quiz-plantas-2",
"Fotosíntesis y polinización (4º y 5º)"
]
]
},
{
"id": "estados",
"t": "Estados de la materia",
"m": "materia",
"h": "materia",
"ap": "reconocer sólidos, líquidos y gases",
"d": "Hielo, agua y vapor: la materia cambia.",
"tm": "5 min",
"tiles": [
"🧊",
"💧",
"♨️"
],
"ic": "balanza",
"v": [
[
"grupos-estados",
"Ordena por grupo"
],
[
"quiz-materia",
"Preguntas"
]
]
},
{
"id": "energia",
"t": "Energías",
"m": "materia",
"h": "materia",
"ap": "distinguir energías renovables y no renovables",
"d": "Sol, viento, petróleo y mucho más.",
"tm": "5 min",
"tiles": [
"☀️",
"💨",
"🛢️"
],
"ic": "rueda",
"v": [
[
"atrapa-energias",
"Atrapa la respuesta"
],
[
"grupos-energia",
"Renovables o no renovables"
],
[
"memoria-energia",
"Memoria de energías"
]
]
},
{
"id": "materiales",
"t": "Duro o blando",
"m": "materia",
"h": "materia",
"ap": "describir propiedades de los materiales",
"d": "Piedra, algodón, vidrio y plastilina.",
"tm": "3 min",
"tiles": [
"🪨",
"🧽",
"🪵"
],
"ic": "iman",
"v": [
[
"grupos-materiales",
"Ordena por grupo"
]
]
},
{
"id": "ciclo-agua",
"t": "El ciclo del agua",
"m": "tierra",
"h": "tierra",
"ap": "explicar cómo viaja el agua",
"d": "Evaporación, nubes, lluvia y regreso al mar.",
"tm": "5 min",
"tiles": [
"☀️",
"☁️",
"🌧️"
],
"ic": "flechas",
"v": [
[
"diagrama-agua",
"Diagrama del ciclo"
],
[
"secuencia-agua",
"Orden correcto"
],
[
"completa-agua",
"Completa la oración"
]
]
},
{
"id": "lee-agua",
"t": "Lee y responde: el agua",
"m": "tierra",
"h": "tierra",
"ap": "comprender textos de ciencias",
"d": "Dos textos cortos y preguntas.",
"tm": "6 min",
"tiles": [
"📖",
"💧",
"🔎"
],
"ic": "libro",
"v": [
[
"cuestionario-agua",
"Lectura y preguntas"
]
]
},
{
"id": "sistema-solar",
"t": "Sistema solar",
"m": "tierra",
"h": "tierra",
"ap": "conocer los astros y sus datos",
"d": "Sol, planetas, Luna y galaxias.",
"tm": "5 min",
"tiles": [
"☀️",
"🪐",
"🌙"
],
"ic": "estrella",
"v": [
[
"une-sistema-solar",
"Une cada astro con su dato"
],
[
"quiz-sistema-solar",
"Preguntas"
],
[
"acertijo-planeta",
"Planeta oculto"
]
]
},
{
"id": "clima",
"t": "Clima y estaciones",
"m": "tierra",
"h": "tierra",
"ap": "relacionar el tiempo atmosférico con su nombre",
"d": "Lluvia, sol, viento y temperatura.",
"tm": "4 min",
"tiles": [
"🌧️",
"☀️",
"🌈"
],
"ic": "nota",
"v": [
[
"quiz-clima",
"Preguntas"
],
[
"memoria-clima",
"Memoria del clima"
]
]
},
{
"id": "reciclaje",
"t": "Reciclaje por colores",
"m": "planeta",
"h": "ambiente",
"ap": "separar residuos para reciclar",
"d": "Papel, vidrio, plástico y orgánico.",
"tm": "5 min",
"tiles": [
"♻️",
"📰",
"🍌"
],
"ic": "cofre",
"v": [
[
"grupos-reciclaje",
"Ordena por grupo"
],
[
"atrapa-reciclaje",
"Atrapa la respuesta"
]
]
},
{
"id": "vivos",
"t": "Seres vivos y no vivos",
"m": "planeta",
"h": "ambiente",
"ap": "diferenciar lo vivo de lo no vivo",
"d": "Piensa si nace, crece y se reproduce.",
"tm": "4 min",
"tiles": [
"🌱",
"🐕",
"🪨"
],
"ic": "check",
"v": [
[
"grupos-vivos",
"Ordena por grupo"
],
[
"vf-naturales",
"Verdadero o falso"
],
[
"hecho-opinion-naturales",
"Hecho u opinión"
]
]
},
{
"id": "sopa",
"t": "Sopa de naturaleza",
"m": "planeta",
"h": "ambiente",
"ap": "reconocer vocabulario científico",
"d": "Definiciones de seres vivos y fenómenos.",
"tm": "6 min",
"tiles": [
"🔎",
"🌿",
"🌊"
],
"ic": "lupa",
"v": [
[
"sopa-naturales",
"Sopa con definiciones"
]
]
},
{
"id": "ecosistema",
"t": "Abrecajas del ecosistema",
"m": "planeta",
"h": "ambiente",
"ap": "conversar sobre cadenas y ecosistemas",
"d": "Tarjetas para pensar y explicar.",
"tm": "6 min",
"tiles": [
"📦",
"🦉",
"🌳"
],
"ic": "cofre",
"v": [
[
"abrecajas-ecosistema",
"Tarjetas para conversar"
]
]
}
],
"NIVELES": [
"Explorador",
"Descubridor",
"Desafío"
],
"GUIA": {
"sentidos": [
"Identificar el órgano de cada sentido y lo que nos permite percibir.",
"Cierren los ojos y descubran un objeto solo con el tacto o el olfato. Luego jueguen y comparen.",
"Si el niño nombra el sentido correcto sin ayuda y explica un ejemplo cotidiano.",
"Una caja con objetos, una venda para los ojos y una cuchara con sal y otra con azúcar."
],
"organos": [
"Ubicar órganos y huesos y saber para qué sirven.",
"Pónganse la mano en el pecho para sentir el corazón y respiren hondo para notar los pulmones.",
"Si une cada órgano con su función y usa palabras como «bombear» o «respirar».",
"Un dibujo del cuerpo y una cinta métrica para medir cuánto mide un fémur."
],
"comida": [
"Elegir alimentos que nos cuidan.",
"Armen juntos el menú del día con un alimento de cada grupo y conversen por qué lo eligieron.",
"Si distingue entre «todos los días» y «de vez en cuando» sin sentirse castigado.",
"Revistas o folletos de supermercado para recortar alimentos."
],
"donde-viven": [
"Relacionar animales con su hábitat.",
"Pregunten: ¿qué necesita este animal para vivir en ese lugar? ¿por qué no podría vivir en otro?",
"Si explica con razones (aletas, alas, patas) y no solo memoriza.",
"Figuras de animales y tres cajas marcadas: agua, aire y tierra."
],
"vertebrados": [
"Clasificar animales según tengan o no columna vertebral.",
"Busquen en el patio un insecto o un caracol y comparen con una foto de un perro o un pez.",
"Si propone una característica para clasificar (huesos, patas, cuerpo blando).",
"Fotos de animales y una lupa."
],
"crias": [
"Memorizar nombres de crías y relacionarlos con sus mamás.",
"Jueguen a decir «yo soy la mamá» y que el niño diga cómo se llama su cría.",
"Si recuerda de qué carta venía cada pareja y usa estrategias de memoria.",
"Cartas hechas en casa con dibujos de animales y sus crías."
],
"mariposa": [
"Ordenar los pasos de una metamorfosis.",
"Observen una oruga o miren un video corto y describan cada cambio con sus palabras.",
"Si cuenta la secuencia sin mirar las tarjetas.",
"Un dibujo en cuatro cuadros que el niño colorea y recorta."
],
"animal-oculto": [
"Hacer preguntas y razonar con pistas.",
"Antes de contestar, pídanle que diga qué animales descartó con cada pista.",
"Si usa pistas para eliminar opciones en lugar de adivinar al azar.",
"Una hoja cuadriculada y una figura tapada con papelitos."
],
"seres-ahorcado": [
"Escribir con ortografía nombres de seres vivos.",
"Elijan un ser vivo y den pistas sin decir su nombre antes de jugar.",
"Si pide letras con lógica y se fija en las vocales.",
"Pizarra pequeña o cuaderno para practicar la palabra al final."
],
"partes-planta": [
"Nombrar y ubicar las partes de una planta.",
"Saquen una planta pequeña con raíz (con cuidado) y señalen cada parte con el dibujo del juego.",
"Si relaciona cada parte con su función: la raíz toma agua, la hoja fabrica alimento.",
"Una planta en maceta, una lupa y un dibujo para rotular."
],
"ciclo-planta": [
"Ordenar las etapas de vida de una planta.",
"Planten un fríjol en algodón húmedo y fotografíen cada día los cambios.",
"Si cuenta qué pasa en cada etapa con sus palabras.",
"Un fríjol, algodón, un vaso transparente y agua."
],
"necesita-planta": [
"Explicar qué necesitan las plantas y cómo se nutren y reproducen.",
"Pongan una planta en la sombra y otra al sol y comparen unos días después.",
"Si usa palabras como luz, agua, fotosíntesis y polinización con sentido.",
"Dos plantas iguales, agua y un cuaderno de observaciones."
],
"estados": [
"Reconocer sólidos, líquidos y gases y sus cambios.",
"Derritan un cubo de hielo y calienten agua para ver vapor. Pregunten: ¿qué cambió?",
"Si dice que el agua sigue siendo agua aunque cambie de estado.",
"Hielo, una olla pequeña (con un adulto) y un vaso."
],
"energia": [
"Distinguir fuentes renovables y no renovables.",
"Conversen sobre qué pasaría si se acabara el petróleo y qué alternativas hay.",
"Si relaciona sol, viento y agua con energías que no se agotan.",
"Un molino de viento de papel y una lámpara solar."
],
"materiales": [
"Describir materiales por sus propiedades.",
"Salgan a buscar en casa objetos duros y blandos y compárenlos al tacto.",
"Si usa adjetivos precisos (duro, blando, liso, rugoso, flexible).",
"Objetos del hogar de distintos materiales."
],
"ciclo-agua": [
"Explicar el recorrido del agua en la naturaleza.",
"Hagan un mini ciclo en una bolsa transparente con agua pegada a una ventana soleada.",
"Si usa palabras como evaporación, condensación y precipitación.",
"Una bolsa con cierre, agua, marcador y cinta."
],
"lee-agua": [
"Comprender textos de ciencias y responder.",
"Lean en voz alta por turnos y pregunten: ¿qué dice el texto? ¿qué no dice?",
"Si encuentra la respuesta en el texto y no solo adivina.",
"Un lápiz para subrayar la respuesta en el texto impreso."
],
"sistema-solar": [
"Conocer el Sol, los planetas y la Luna.",
"Hagan una maqueta del sistema solar con frutas o pelotas de distintos tamaños.",
"Si ordena los planetas por cercanía y menciona un dato de cada uno.",
"Pelotas o frutas de varios tamaños y una linterna."
],
"clima": [
"Relacionar el clima con su nombre y sus efectos.",
"Miren juntos el cielo cada mañana y anoten cómo está el tiempo.",
"Si usa vocabulario del clima en su vida diaria (hoy llueve, hace viento).",
"Un calendario para anotar el tiempo de cada día."
],
"reciclaje": [
"Separar residuos para reciclar.",
"Pongan en casa tres cestos con etiquetas y revisen juntos en qué cesto va cada residuo.",
"Si explica por qué reciclar ayuda al planeta.",
"Tres cestos o cajas y etiquetas de papel."
],
"vivos": [
"Distinguir seres vivos de objetos.",
"Hagan una lista de características de los seres vivos: nacen, crecen, se alimentan, se reproducen y mueren.",
"Si usa esas características para justificar su respuesta.",
"Tarjetas con dibujos de seres vivos y de objetos."
],
"sopa": [
"Reconocer vocabulario científico y leer definiciones.",
"Primero lean las definiciones y adivinen la palabra antes de buscarla en la sopa.",
"Si usa la definición para encontrar la palabra y no solo rastrea letras.",
"Lápices de colores para marcar las palabras en una copia impresa."
],
"ecosistema": [
"Explicar relaciones entre seres vivos de un ecosistema.",
"Elijan una tarjeta y conversen con ejemplos del barrio o del campo.",
"Si menciona productores, consumidores y descomponedores con ejemplos.",
"Un cuaderno para dibujar una cadena alimentaria."
]
},
"GRADOS_GUIA": [
[
"Preescolar",
"Exploran con los sentidos: observan, tocan, huelen y nombran lo que ven. Los juegos son cortos y con dibujos grandes."
],
[
"1.º y 2.º",
"Clasifican seres vivos y objetos, ordenan ciclos sencillos y empiezan a explicar con «porque»."
],
[
"3.º",
"Relacionan causas y efectos: estados de la materia, ciclo del agua, ecosistemas."
],
[
"4.º y 5.º",
"Usan vocabulario científico (fotosíntesis, energía renovable) y explican procesos completos."
]
],
"RET": {
"pregunta": [
[
[
"¿Qué parte de la planta está bajo la tierra?",
"La raíz",
"El tallo",
"La flor",
"La raíz toma agua del suelo."
],
[
"¿Qué animal vive en el agua?",
"El pez",
"El perro",
"El loro",
"Los peces respiran con branquias."
],
[
"¿Con qué parte del cuerpo olemos?",
"La nariz",
"Los ojos",
"Las manos",
"La nariz detecta los olores."
],
[
"¿Qué debemos beber todos los días para estar sanos?",
"Agua",
"Gaseosa",
"Pintura",
"El agua mantiene sano el cuerpo."
]
],
[
[
"¿Cómo se llama la estrella que nos da luz y calor?",
"El Sol",
"La Luna",
"Marte",
"El Sol es una estrella."
],
[
"¿En qué estado está el hielo?",
"Sólido",
"Líquido",
"Gas",
"El hielo es agua sólida."
],
[
"¿Qué animales tienen huesos por dentro?",
"Los vertebrados",
"Los invertebrados",
"Ninguno",
"Los vertebrados tienen columna vertebral."
],
[
"¿Qué sale de una semilla?",
"Una planta nueva",
"Una piedra",
"Un insecto",
"Al germinar, la semilla se vuelve brote."
]
],
[
[
"¿Cómo se llama el proceso con el que las plantas fabrican su alimento?",
"Fotosíntesis",
"Digestión",
"Evaporación",
"Usan luz, agua y dióxido de carbono."
],
[
"¿Cuál de estas energías es renovable?",
"La solar",
"El carbón",
"El petróleo",
"El Sol no se agota."
],
[
"¿Cuál es el planeta más grande del sistema solar?",
"Júpiter",
"Tierra",
"Mercurio",
"Júpiter es un gigante de gas."
],
[
"¿Cómo se llama el paso del vapor de agua a gotitas?",
"Condensación",
"Evaporación",
"Fusión",
"Al enfriarse, el vapor se condensa."
]
]
],
"adivinanza": [
[
[
"Tengo hojas y raíces, doy sombra y frutos. ¿Qué soy?",
[
"Un árbol",
"Un pez",
"Una piedra"
],
0
],
[
"Vuelo de flor en flor y hago miel. ¿Quién soy?",
[
"Una abeja",
"Un pez",
"Un gato"
],
0
],
[
"Soy redondo y amarillo y caliento la Tierra. ¿Qué soy?",
[
"El Sol",
"La Luna",
"Una nube"
],
0
],
[
"Caigo del cielo y mojo la tierra. ¿Qué soy?",
[
"La lluvia",
"El viento",
"La arena"
],
0
]
],
[
[
"Tengo ocho patas y hago telas. ¿Quién soy?",
[
"La araña",
"La mariposa",
"El pez"
],
0
],
[
"Soy líquida, pero con mucho frío me vuelvo hielo. ¿Qué soy?",
[
"El agua",
"La piedra",
"El aire"
],
0
],
[
"Me ves de noche, cambio de forma y no tengo luz propia. ¿Qué soy?",
[
"La Luna",
"El Sol",
"Una estrella fugaz"
],
0
],
[
"Tengo plumas, pico y pongo huevos. ¿Quién soy?",
[
"Un ave",
"Un perro",
"Un pez"
],
0
]
],
[
[
"Soy verde y atrapo la luz del Sol en las hojas. ¿Qué sustancia soy?",
[
"Clorofila",
"Savia",
"Arena"
],
0
],
[
"Giro alrededor del Sol y tengo anillos. ¿Qué planeta soy?",
[
"Saturno",
"Marte",
"Venus"
],
0
],
[
"Bombeo sangre por todo el cuerpo. ¿Qué órgano soy?",
[
"El corazón",
"El pulmón",
"El estómago"
],
0
],
[
"Soy el comienzo de la cadena alimentaria y fabrico mi comida con luz. ¿Quién soy?",
[
"Una planta",
"Un león",
"Una serpiente"
],
0
]
]
],
"vf": [
[
[
"Los peces viven en el agua.",
true,
"Los peces respiran por branquias."
],
[
"El Sol sale de noche.",
false,
"El Sol sale de día."
],
[
"Las plantas necesitan agua.",
true,
"Sin agua se marchitan."
],
[
"Los perros tienen alas para volar.",
false,
"Los perros caminan; no vuelan."
]
],
[
[
"El hielo es agua en estado sólido.",
true,
"Al calentarlo se derrite."
],
[
"La Luna tiene luz propia.",
false,
"La Luna refleja la luz del Sol."
],
[
"Las mariposas son insectos.",
true,
"Tienen seis patas y el cuerpo en tres partes."
],
[
"Los pulmones sirven para pensar.",
false,
"Pensamos con el cerebro; los pulmones sirven para respirar."
]
],
[
[
"La Tierra es un planeta del sistema solar.",
true,
"Es el tercero desde el Sol."
],
[
"Las plantas liberan oxígeno.",
true,
"Lo sueltan durante la fotosíntesis."
],
[
"El petróleo es una energía renovable.",
false,
"Se agota; no es renovable."
],
[
"Todos los animales son vertebrados.",
false,
"Hay muchos invertebrados, como insectos y caracoles."
]
]
],
"completa": [
[
[
"La planta toma agua con sus ___.",
[
"raíces",
"alas",
"orejas"
],
0
],
[
"El pez respira dentro del ___.",
[
"agua",
"árbol",
"cielo"
],
0
],
[
"Con los ojos ___.",
[
"vemos",
"oímos",
"saboreamos"
],
0
],
[
"Las vacas viven en la ___.",
[
"tierra",
"agua",
"nube"
],
0
]
],
[
[
"El agua se vuelve vapor cuando se ___.",
[
"calienta",
"congela",
"pinta"
],
0
],
[
"El ___ nos da luz y calor.",
[
"Sol",
"mar",
"viento"
],
0
],
[
"Los animales sin huesos se llaman ___.",
[
"invertebrados",
"vertebrados",
"plantas"
],
0
],
[
"Las semillas ___ cuando reciben agua y calor.",
[
"germinan",
"vuelan",
"cantan"
],
0
]
],
[
[
"Las plantas fabrican su alimento mediante la ___.",
[
"fotosíntesis",
"digestión",
"evaporación"
],
0
],
[
"La energía del viento se llama ___.",
[
"eólica",
"solar",
"nuclear"
],
0
],
[
"Los planetas giran alrededor del ___.",
[
"Sol",
"mar",
"polvo"
],
0
],
[
"Los animales que comen solo plantas son ___.",
[
"herbívoros",
"carnívoros",
"omnívoros"
],
0
]
]
]
}
};
