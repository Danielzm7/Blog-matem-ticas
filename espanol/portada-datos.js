/* Datos de la portada de Español (mundos, tarjetas agrupadas, retos, guía para familias y docentes).
   Los juegos en sí viven en catalogo.js y datos/<id>.json; aquí solo se agrupan y se describen. */
window.ESP_PORTADA = (function(){
var MUNDOS = [
 {id:'letras', n:'Letras y sonidos', corto:'Letras', col:'sky', d:'Abecedario, vocales y sílabas para empezar a leer.', tiles:['A','B','C']},
 {id:'palabras', n:'Palabras y vocabulario', corto:'Palabras', col:'sun', d:'Une, compara y recuerda palabras nuevas.', tiles:['sol','luna']},
 {id:'leo', n:'Leo y comprendo', corto:'Lectura', col:'rose', d:'Lee textos cortos y piensa qué dicen.', tiles:['¿?','!']},
 {id:'gramatica', n:'Gramática', corto:'Gramática', col:'mint', d:'Artículos, sustantivos, verbos y adjetivos.', tiles:['el','la','los']},
 {id:'ortografia', n:'Ortografía y escritura', corto:'Escritura', col:'lilac', d:'Ordena letras y escribe cada palabra bien.', tiles:['b','v','h']},
 {id:'retos', n:'Retos y tesoros', corto:'Retos', col:'pink', d:'Sopas, cofres y premios para los valientes.', tiles:['★','?']}
];
var HABS = [['letras','Letras y sonidos'],['vocab','Vocabulario'],['compr','Comprensión lectora'],['gram','Gramática'],['orto','Ortografía']];
/* v: [id de juego, etiqueta de la versión]. tm: tiempo. t: tiles del dibujo. ic: adorno. */
var TARJETAS = [
 {id:'rompe', t:'Rompecabezas de letras', m:'letras', h:'letras', ap:'reconocer la forma de cada letra', d:'Arma la tarjeta de cada letra pieza por pieza.', tm:'5 min', tiles:['A','B','C'], ic:'puzzle',
  v:[['rompe-letras-1','a, b, c, d'],['rompe-letras-3','e, f, g, h'],['rompe-letras-4','i, j, k, l'],['rompe-letras-2','m, n, o, p'],['rompe-letras-5','m, n, ñ, o'],['rompe-letras-6','q, r, s, t'],['rompe-letras-7','u, v, w, x, y, z']]},
 {id:'zoo', t:'Zoo de sílabas', m:'letras', h:'letras', ap:'armar palabras con sus sílabas', d:'Forma el nombre de cada animal juntando sílabas.', tm:'5 min', tiles:['ga','to','pe'], ic:'huella',
  v:[['zoo-silabas-1','2 sílabas'],['zoo-silabas-2','3 y 4 sílabas']]},
 {id:'vocales', t:'Vocales', m:'letras', h:'letras', ap:'reconocer las cinco vocales', d:'Une, escucha y completa con a, e, i, o, u.', tm:'4 min', tiles:['A','E','I'], ic:'nota',
  v:[['une-vocales','Une las vocales'],['une-vocal-dibujo','Vocal y dibujo'],['ruta-vocales','Ruta de vocales'],['silaba-vocales','¿Qué vocal falta?']]},
 {id:'silabas', t:'Sílabas encantadas', m:'letras', h:'letras', ap:'completar palabras con la sílaba que falta', d:'Mira el dibujo y toca la sílaba que falta.', tm:'4 min', tiles:['ma','__','la'], ic:'varita',
  v:[['silaba-faltante-1','Sílabas encantadas'],['silaba-faltante-2','Sílabas con grupos']]},
 {id:'ruta', t:'Ruta de letras', m:'letras', h:'letras', ap:'asociar el sonido con la letra', d:'Escucha la letra y salta a la piedra correcta.', tm:'4 min', tiles:['m','n','ñ'], ic:'altavoz',
  v:[['ruta-letras','Ruta de letras']]},
 {id:'leer', t:'Escucha y lee', m:'letras', h:'letras', ap:'leer palabras sencillas', d:'Escucha la palabra y toca la tarjeta correcta.', tm:'4 min', tiles:['pan','pez'], ic:'libro',
  v:[['leer-palabras','Escucha y lee']]},

 {id:'une', t:'Une las parejas', m:'palabras', h:'vocab', ap:'relacionar palabras, dibujos y formas', d:'Arrastra o toca para juntar cada pareja.', tm:'4 min', tiles:['A','a'], ic:'enlace',
  v:[['une-palabra-imagen','Dibujo y nombre'],['une-mayusculas','Mayúsculas y minúsculas'],['une-singular-plural','Singular y plural'],['une-antonimos','Antónimos']]},
 {id:'sinant', t:'Carrera de sinónimos y antónimos', m:'palabras', h:'vocab', ap:'encontrar palabras que significan lo mismo o lo contrario', d:'Corre y elige la palabra que va.', tm:'4 min', tiles:['sube','baja'], ic:'flechas',
  v:[['palabras-sinonimos','Sinónimos'],['palabras-antonimos','Antónimos']]},
 {id:'cartas', t:'Cartas de palabras', m:'palabras', h:'vocab', ap:'decir palabras y usarlas en oraciones', d:'Saca una carta y di la palabra en voz alta.', tm:'5 min', tiles:['sol','mar','pan'], ic:'cartas',
  v:[['cartas-palabras','Cartas de palabras'],['cartas-cuentos','Cartas para inventar']]},
 {id:'observar', t:'Observar y recordar', m:'palabras', h:'vocab', ap:'fijarte bien y recordar lo que viste', d:'Mira con atención y elige lo que viste.', tm:'4 min', tiles:['?','?','?'], ic:'lupa',
  v:[['observar-objetos','Objetos'],['observar-palabras','Palabras']]},

 {id:'comprension', t:'Lee y responde', m:'leo', h:'compr', ap:'entender lo que lees y responder preguntas', d:'Textos cortos con preguntas para leer con calma.', tm:'6 min', tiles:['¿Qué?','¿Quién?'], ic:'libro',
  v:[['comprension-animales','Animales'],['comprension-inferencias','Lo que el texto no dice']]},
 {id:'vf', t:'Verdadero o falso', m:'leo', h:'compr', ap:'comprobar si una oración coincide con el dibujo', d:'Lee la oración, mira el dibujo y decide.', tm:'4 min', tiles:['V','F'], ic:'check',
  v:[['vf-casa','La casa'],['vf-animales','Animales y plantas']]},
 {id:'hecho', t:'Hecho u opinión', m:'leo', h:'compr', ap:'distinguir lo que se puede comprobar de lo que es un gusto', d:'Decide si es un hecho o una opinión.', tm:'5 min', tiles:['H','O'], ic:'balanza',
  v:[['hecho-opinion-1','Hecho u opinión']]},

 {id:'articulos', t:'Artículos: el, la, los, las', m:'gramatica', h:'gram', ap:'usar el artículo que acompaña al nombre', d:'Arrastra el artículo que va en el hueco.', tm:'4 min', tiles:['el','la','los'], ic:'hueco',
  v:[['completa-articulos','Completa con el, la, los, las']]},
 {id:'verbos', t:'Verbos y adjetivos', m:'gramatica', h:'gram', ap:'reconocer acciones y cualidades', d:'Toca la palabra que dice una acción o cómo es algo.', tm:'4 min', tiles:['corre','alto'], ic:'lapiz',
  v:[['seleccion-verbos','Encuentra el verbo'],['seleccion-adjetivos','Encuentra el adjetivo']]},
 {id:'tesoros', t:'Tesoros de palabras', m:'gramatica', h:'gram', ap:'clasificar sustantivos, verbos y adjetivos', d:'Encuentra 5 seguidas para abrir el cofre y ganar la joya.', tm:'6 min', tiles:['nombre','acción','cómo es'], ic:'gema',
  v:[['tesoro-sustantivos','Sustantivos'],['tesoro-verbos','Verbos'],['tesoro-adjetivos','Adjetivos']]},

 {id:'anagrama', t:'Ordena las letras', m:'ortografia', h:'orto', ap:'escribir cada palabra con sus letras en orden', d:'Mira el dibujo y ordena las letras.', tm:'5 min', tiles:['o','s','l'], ic:'lapiz',
  v:[['anagrama-preescolar','Palabras cortas'],['anagrama-primero','Palabras y oraciones']]},
 {id:'ahorcado', t:'Ahorcado con globos', m:'ortografia', h:'orto', ap:'escribir palabras con sus tildes y letras', d:'Adivina la palabra sin reventar los globos.', tm:'5 min', tiles:['_','a','_'], ic:'globo',
  v:[['ahorcado-animales','Animales'],['ahorcado-escuela','La escuela']]},
 {id:'completa', t:'Completa la oración', m:'ortografia', h:'orto', ap:'elegir la forma correcta del verbo', d:'Elige el verbo que encaja en la oración.', tm:'5 min', tiles:['canta','__'], ic:'hueco',
  v:[['completa-verbos','Completa con el verbo correcto']]},
 {id:'magneticas', t:'Palabras magnéticas', m:'ortografia', h:'orto', ap:'formar palabras uniendo sílabas', d:'Junta las sílabas para formar cada palabra.', tm:'5 min', tiles:['ma','me','mi'], ic:'iman',
  v:[['magneticas-ma-me-mi','ma, me, mi'],['magneticas-c','Sílabas con c']]},

 {id:'bonus', t:'Tesoros alineados', m:'retos', h:'gram', ap:'practicar rápido con tres tesoros en línea', d:'Alinea 3 o más tesoros iguales antes de que se acabe el tiempo.', tm:'3 min', tiles:['◆','◆','◆'], ic:'gema',
  v:[['bonus-tesoros','Tres en línea']]},
 {id:'sopa', t:'Sopa de letras', m:'retos', h:'vocab', ap:'encontrar palabras escondidas con ayuda de pistas', d:'Lee la pista y encuentra la palabra escondida.', tm:'6 min', tiles:['S','O','P','A'], ic:'lupa',
  v:[['sopa-animales','Animales'],['sopa-naturaleza','Naturaleza']]},
 {id:'abrecajas', t:'Abrecajas', m:'retos', h:'letras', ap:'decir palabras y hablar con claridad', d:'Abre cada caja y cumple el reto oral.', tm:'5 min', tiles:['?'], ic:'cofre',
  v:[['abrecajas-letras','De letras'],['abrecajas-hablar','Para hablar']]},
 {id:'rueda', t:'Rueda de preguntas', m:'retos', h:'compr', ap:'responder en voz alta y pensar lo que leemos', d:'Gira la rueda y responde la pregunta.', tm:'5 min', tiles:['¿?'], ic:'rueda',
  v:[['rueda-preguntas-1','Rueda de preguntas'],['rueda-preguntas-2','Rueda de lectura']]}
];
var NIVELES = ['Explorador','Descubridor','Desafío'];

/* Guía para familias y docentes: cómo acompañar cada juego */
var GUIA = {
 rompe:['Reconocer la forma de cada letra y sus partes.','Pide que diga el nombre de la letra antes de armarla y que la «dibuje» en el aire con el dedo.','Si empieza por los bordes, si gira las piezas y si nombra la letra al terminar.','Plastilina o cuerda para formar la misma letra en la mesa.'],
 zoo:['Dividir palabras en sílabas y volver a unirlas.','Aplaudan una vez por cada sílaba y cuenten juntos cuántas tiene el animal.','Si une las sílabas en orden y si pronuncia la palabra completa al terminar.','Tarjetas de sílabas recortadas de papel.'],
 vocales:['Reconocer las cinco vocales, su sonido y su forma.','Pregunta «¿con qué vocal empieza?» y busquen objetos del salón que empiecen igual.','Si confunde e con i o o con u, y si relaciona mayúscula con minúscula.','Hojas con las vocales grandes y lápices de colores.'],
 silabas:['Completar palabras con la sílaba que falta.','Lee la palabra con el hueco y pregunta cómo suena lo que falta antes de elegir.','Si lee la palabra completa y si usa el dibujo como pista.','Tiras de papel con palabras y sílabas tapadas con un dedo.'],
 ruta:['Asociar el sonido de la letra con su forma.','Dile la letra en voz baja y pide que la busque; luego cambien los turnos.','Si reacciona al sonido y si reconoce letras parecidas (b, d, p, q).','Un abecedario ilustrado a la vista.'],
 leer:['Leer palabras sencillas y relacionarlas con su significado.','Léanla juntos en voz alta y luego que la lea solo; pregunta qué dibujo se imagina.','Si lee de corrido o por sílabas y si espera a escuchar antes de tocar.','Tarjetas con palabras y dibujos hechas en casa.'],
 une:['Relacionar palabras con dibujos, mayúsculas con minúsculas, plurales y antónimos.','Pide que explique por qué une cada pareja; si se equivoca, léanla de nuevo.','Si comprueba cada pareja antes de soltar y qué pares le cuestan.','Cartas de memoria con parejas de palabras.'],
 sinant:['Ampliar el vocabulario con sinónimos y antónimos.','Antes de elegir, pregunta «¿qué significa esta palabra?» y que invente una oración.','Si distingue «lo mismo» de «lo contrario» y si usa la palabra en una frase.','Un cuaderno de palabras con su «pareja».'],
 cartas:['Decir palabras con claridad y usarlas en oraciones.','Túrnense: una carta, una palabra, una oración; después inventen una historia.','Si pronuncia bien, si construye oraciones completas y si se anima a inventar.','Cartas de papel con dibujos y palabras.'],
 observar:['Atención visual y memoria de trabajo.','Cuenten juntos lo que ven antes de que desaparezca y repitan la lista en voz alta.','Si usa una estrategia (repetir, agrupar) y cuánto recuerda.','Objetos pequeños sobre una bandeja y un paño.'],
 comprension:['Comprender un texto, encontrar datos y hacer inferencias.','Lean el texto juntos y pregunta «¿cómo lo sabes?» después de cada respuesta.','Si vuelve al texto para comprobar y si distingue lo que dice de lo que se deduce.','Un cuento corto del salón o de casa para comparar.'],
 vf:['Comprobar si una oración coincide con la imagen.','Pide que señale en el dibujo la parte que prueba su respuesta.','Si lee toda la oración antes de decidir.','Dibujos del libro de texto para inventar oraciones.'],
 hecho:['Distinguir hechos (se comprueban) de opiniones (gustos).','Pregunta «¿cómo podríamos comprobarlo?». Si no se puede, probablemente es una opinión.','Si argumenta con ejemplos y si detecta palabras como «mejor» o «bonito».','Titulares o frases del periódico escolar.'],
 articulos:['Usar el, la, los, las según el nombre.','Lean la frase en voz alta con cada opción para escuchar cuál suena bien.','Si identifica el género y el número del nombre.','Tarjetas con nombres para armar frases.'],
 verbos:['Reconocer acciones (verbos) y cualidades (adjetivos).','Pide una mímica: «¿qué acción hace?» o «¿cómo es?» para cada palabra.','Si distingue qué palabra dice «qué hace» y cuál «cómo es».','Una cartulina con dos columnas: acciones y cualidades.'],
 tesoros:['Clasificar palabras en sustantivos, verbos y adjetivos.','Pregunta qué palabra nombra, cuál es acción y cuál describe, antes de abrir el cofre.','Si mantiene la racha y qué clase le cuesta más.','Tres sobres rotulados para clasificar tarjetas.'],
 anagrama:['Escribir la palabra con las letras en orden.','Pide que diga la palabra primero y luego ordene las letras; revisen de izquierda a derecha.','Si empieza por la primera letra y si revisa la palabra al final.','Letras móviles o fichas de cartón.'],
 ahorcado:['Ortografía: letras, tildes y escritura de la palabra.','Antes de elegir una letra, pregunta cuántas letras tiene y qué sonidos oye.','Si piensa por qué elige cada letra y si recuerda la tilde.','Un tablero de papel con rayitas para jugar en grupo.'],
 completa:['Conjugar y concordar el verbo con la oración.','Lean la oración completa con cada verbo y elijan la que suena correcta.','Si cuida el tiempo verbal y la persona.','Tarjetas con oraciones para completar en el cuaderno.'],
 magneticas:['Formar palabras uniendo sílabas.','Lee las sílabas, júntalas despacio y pregunta qué palabra se formó.','Si junta sílabas en orden y si lee la palabra de corrido.','Sílabas recortadas en tarjetas.'],
 bonus:['Practicar rápido la clasificación de palabras.','Jueguen por turnos y celebren cada línea; hablen de qué tesoro vale más.','Si planea antes de mover y si mantiene la calma con el tiempo.','Un cronómetro si juegan en grupo.'],
 sopa:['Buscar palabras con ayuda de pistas.','Lean la pista juntos y piensen la palabra antes de buscarla en la sopa.','Si busca en todas las direcciones y si deletrea la palabra encontrada.','Un marcador de colores para repasar en papel.'],
 abrecajas:['Expresión oral y vocabulario.','Escucha con atención y pide una frase completa; no corrijas durante el reto, hazlo al final.','Si habla con claridad y si se anima a decir más.','Una caja real para esconder los retos.'],
 rueda:['Responder en voz alta y pensar lo que leemos.','Pide que justifique cada respuesta con una razón o una parte del texto.','Si escucha la pregunta completa y si argumenta.','Una ruleta de cartón y una lista de preguntas.']
};
var GRADOS_GUIA = [
 ['Preescolar','Reconoce su nombre y las vocales, juega con rimas y sonidos iniciales, y empieza a trazar letras.'],
 ['1.º','Asocia letras con sonidos, lee palabras y oraciones cortas y escribe con ayuda.'],
 ['2.º','Lee con más fluidez, usa mayúsculas y punto y escribe oraciones propias.'],
 ['3.º','Lee textos cortos, reconoce sustantivos, verbos y adjetivos y cuida la ortografía básica.'],
 ['4.º','Hace inferencias, usa sinónimos y antónimos y escribe párrafos con sentido.'],
 ['5.º','Distingue hechos de opiniones, resume textos y revisa su propia escritura.']
];

/* Reto del día: tres niveles de dificultad (0, 1, 2) */
var RET = {
 palabra:[ /* [palabra, significado correcto, otro1, otro2] */
  [['sol','La estrella que nos da luz y calor','Un animal del mar','Una fruta dulce'],['pan','Un alimento que se hace con harina','Un juguete de ruedas','Una prenda de abrigo'],['luna','Lo que vemos brillar en la noche','Una herramienta','Un instrumento'],['casa','El lugar donde vive una familia','Un medio de transporte','Un tipo de fruta'],['pato','Un ave que nada en el agua','Un árbol grande','Una flor roja']],
  [['biblioteca','Lugar donde se guardan y se prestan libros','Lugar donde se vende pan','Lugar donde se juega al fútbol'],['jardín','Terreno donde se cultivan flores y plantas','Mueble para guardar ropa','Instrumento para medir'],['amable','Que trata bien a los demás','Que corre muy rápido','Que tiene mucha hambre'],['valiente','Que no se deja vencer por el miedo','Que duerme mucho','Que es muy pequeño'],['tesoro','Cosas de mucho valor guardadas','Un tipo de tela','Una montaña alta']],
  [['curioso','Que quiere saber y descubrir cosas nuevas','Que se enoja con facilidad','Que no habla nunca'],['generoso','Que comparte lo que tiene con los demás','Que guarda todo para sí','Que llega siempre tarde'],['paciencia','Capacidad de esperar con calma','Mucha velocidad al correr','Una forma de cocinar'],['horizonte','Línea lejana donde parecen juntarse cielo y tierra','Habitación de una casa','Parte de un libro'],['sabio','Persona que sabe mucho y piensa bien','Persona que corre rápido','Persona que canta fuerte']]
 ],
 adivinanza:[
  [['Soy redonda y amarilla, de día salgo a brillar. ¿Quién soy?',['El sol','La luna','Una pelota'],0],['Tiene cuatro patas y no camina; sirve para sentarte. ¿Qué es?',['La silla','El perro','La mesa'],0],['Vuela sin alas y llora sin ojos. ¿Qué es?',['La nube','El pájaro','El viento'],0],['Blanca por dentro, verde por fuera; si quieres que te lo diga, espera. ¿Qué es?',['La pera','La luna','La lechuga'],0],['Tiene hojas y no es libro; tiene tronco y no es persona. ¿Qué es?',['El árbol','La flor','El cuaderno'],0]],
  [['Salgo de noche y me escondo de día; con mi luz tú puedes ver el camino. ¿Qué soy?',['La luna','El sol','La linterna del carro'],0],['Dos hermanas gemelas que siempre están enfrente y nunca se ven. ¿Qué son?',['Las orejas','Las manos','Los ojos'],2],['Tengo agujas y no sé coser, tengo números y no sé leer. ¿Qué soy?',['El reloj','El cactus','La regla'],0],['Doy luz en la oscuridad y me apago de un soplo. ¿Qué soy?',['Una vela','El sol','La luna'],0],['Tengo hojas y no soy árbol, tengo lomo y no soy animal; me puedes leer. ¿Qué soy?',['Un libro','Una planta','Un caballo'],0]],
  [['Siempre sube pero nunca baja. ¿Qué es?',['La edad','La escalera','El humo'],0],['Siempre está en el mismo lugar y recorre el mundo. ¿Qué es?',['El sello postal','La carretera','La brújula'],0],['Tengo ciudades pero no casas, tengo montañas pero no árboles. ¿Qué soy?',['Un mapa','Un libro','Un globo'],0],['Me puedes romper sin tocarme. ¿Qué soy?',['Una promesa','Un vaso','Una galleta'],0],['Cuanto más grande es, menos se ve. ¿Qué es?',['La oscuridad','El océano','El silencio'],0]]
 ],
 oracion:[ /* [oración con ___, [opciones], índice correcto] */
  [['El gato ___ la leche.',['bebe','beben','bebo'],0],['Mi mamá ___ una torta.',['hace','hacen','hacemos'],0],['___ niños juegan en el parque.',['Los','El','La'],0],['La luna ___ de noche.',['brilla','brillan','brillas'],0],['Yo ___ mi cuaderno.',['abro','abre','abren'],0]],
  [['Los pájaros ___ en el árbol.',['cantan','canta','cantas'],0],['Ayer nosotros ___ al parque.',['fuimos','vamos','iremos'],0],['Las flores ___ muy bonitas.',['son','es','eres'],0],['Tú ___ muy rápido.',['corres','corremos','corren'],0],['La niña ___ una carta a su abuela.',['escribió','escribieron','escribimos'],0]],
  [['Si estudias mucho, ___ mejores notas.',['sacarás','sacaste','sacaban'],0],['Ellos ___ la tarea antes de jugar.',['terminaron','terminó','terminé'],0],['Mañana nosotros ___ al museo.',['iremos','fuimos','íbamos'],0],['Ojalá ___ pronto la lluvia.',['pare','paro','paré'],0],['Mis amigos y yo ___ un cuento.',['leímos','leyó','leí'],0]]
 ],
 trabalenguas:[
  ['Pablito clavó un clavito. ¿Qué clavito clavó Pablito?','Tres tristes tigres tragaban trigo en un trigal.','Pepe Pecas pica papas con un pico, con un pico pica papas Pepe Pecas.','El perro de San Roque no tiene rabo porque Ramón Ramírez se lo ha robado.','Cuando cuentes cuentos, cuenta cuántos cuentos cuentas.'],
  ['Como poco coco como, poco coco compro.','Paco Peco, chico rico, insultaba como un loco a su tío Federico.','Treinta y tres tramos de trigo tiene el trigal; tres tristes tigres lo trillan.','Un tigre, dos tigres, tres tigres tragan trigo en tres tristes trastos.','Erre con erre cigarro, erre con erre barril; rápido ruedan los carros cargados de azúcar al ferrocarril.'],
  ['El cielo está enladrillado, ¿quién lo desenladrillará? El desenladrillador que lo desenladrille, buen desenladrillador será.','Si Pancha plancha con cuatro planchas, ¿con cuántas planchas plancha Pancha?','Debajo de un carro se encontró un perro; el perro que encontró, con ruedas se espantó.','Una gallina pinta pica pinta; pica pica pica la gallina pinta, pica pica pica pico la gallina.','Compré pocas copas, pocas copas compré; como compré pocas copas, pocas copas pagué.']
 ],
 vocal:[['casa','sol','pan','luna','mesa'],['ventana','jirafa','cuaderno','mariposa','zapato'],['biblioteca','elefante','escuela','murciélago','computadora']],
 letras:[['sol','pan','mar','luz','pie'],['gato','perro','nube','flor','playa'],['escuela','familia','jardín','amistad','aventura']]
};
/* Materiales para imprimir: PDFs por edad (5 a 10 años); cada ficha tiene versión 1 y 2 */
var MATERIALES = [
 {id:'punteadas', n:'Letras punteadas', g:'Letras y sonidos', d:'Repasa letras y palabras con trazos punteados.', ap:'trazar letras con calma', tm:'10 min', ed:[5,6,7]},
 {id:'une', n:'Une dibujo con palabra', g:'Palabras', d:'Une cada dibujo con su palabra escrita.', ap:'leer palabras y asociarlas con su dibujo', tm:'8 min', ed:[5,6,7,8]},
 {id:'silabas', n:'Completa las sílabas', g:'Letras y sonidos', d:'Escribe la sílaba que falta en cada palabra.', ap:'completar palabras con sílabas', tm:'10 min', ed:[5,6,7,8,9]},
 {id:'sopa', n:'Sopa de letras', g:'Palabras', d:'Encuentra las palabras escondidas en la cuadrícula.', ap:'reconocer palabras escritas', tm:'12 min', ed:[6,7,8,9,10]},
 {id:'lectura', n:'Lectura corta con preguntas', g:'Lectura', d:'Un texto corto y preguntas para responder por escrito.', ap:'comprender y responder por escrito', tm:'12 min', ed:[6,7,8,9,10]},
 {id:'oracion', n:'Ordena la oración', g:'Ortografía', d:'Ordena las palabras para formar oraciones.', ap:'escribir oraciones con sentido', tm:'10 min', ed:[6,7,8,9,10]},
 {id:'rimas', n:'Rimas', g:'Palabras', d:'Une las palabras que suenan igual al final.', ap:'reconocer rimas', tm:'8 min', ed:[5,6,7,8]},
 {id:'bingo', n:'Bingo de palabras', g:'Palabras', d:'Dos tablas para jugar en familia: escucha, lee y tacha.', ap:'leer palabras con atención', tm:'15 min', ed:[5,6,7,8]},
 {id:'memoria', n:'Memoria de sílabas', g:'Letras y sonidos', d:'Tarjetas para recortar y encontrar parejas de sílabas.', ap:'reconocer y leer sílabas', tm:'12 min', ed:[5,6,7]},
 {id:'cuento', n:'Escribo mi cuento', g:'Lectura', d:'Dibuja y escribe un cuento con inicio, nudo y final.', ap:'escribir un texto con sentido', tm:'20 min', ed:[6,7,8,9,10]},
 {id:'crucigrama', n:'Crucigrama', g:'Palabras', d:'Lee las pistas y completa el crucigrama.', ap:'leer pistas y escribir palabras', tm:'15 min', ed:[7,8,9,10]},
 {id:'laberinto', n:'Laberinto de letras', g:'Letras y sonidos', d:'Sigue las letras en orden para salir del laberinto.', ap:'reconocer el orden del abecedario y las vocales', tm:'10 min', ed:[5,6,7,8]},
 {id:'pinta', n:'Pinta por letras', g:'Letras y sonidos', d:'Pinta cada casilla según su letra y descubre un dibujo.', ap:'reconocer letras y seguir una clave', tm:'12 min', ed:[5,6,7,8]},
 {id:'vocales', n:'Vocales', g:'Letras y sonidos', d:'Completa palabras con la vocal que falta.', ap:'reconocer las vocales', tm:'8 min', ed:[5,6,7]}
];
var GRUPOS_MAT = ['Letras y sonidos','Palabras','Lectura','Gramática','Ortografía'];
return {MUNDOS:MUNDOS, HABS:HABS, TARJETAS:TARJETAS, NIVELES:NIVELES, GUIA:GUIA, GRADOS_GUIA:GRADOS_GUIA, RET:RET, MATERIALES:MATERIALES, GRUPOS_MAT:GRUPOS_MAT};
})();
