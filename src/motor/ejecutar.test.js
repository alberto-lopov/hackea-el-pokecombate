import { describe, it, expect } from 'vitest';
import {
  ejecutarEnMundo,
  ejecutarEjercicio,
  instantaneaCartas,
  instantaneaRegistro,
} from './ejecutar.js';
import ejercicio07 from '../ejercicios/07-condicional-pocion.js';
import ejercicio09 from '../ejercicios/09-condicional-curar-atacar.js';
import ejercicio10 from '../ejercicios/10-condicional-ventaja-tipo.js';
import ejercicio11 from '../ejercicios/11-condicional-plan-combate.js';
import ejercicio12 from '../ejercicios/12-bucle-while.js';
import ejercicio13 from '../ejercicios/13-bucle-for-doble-patada.js';
import ejercicio14 from '../ejercicios/14-bucle-for-golpes-furia.js';
import ejercicio15 from '../ejercicios/15-equipo-recuento.js';
import ejercicio16 from '../ejercicios/16-equipo-mas-fuerte.js';
import ejercicio17 from '../ejercicios/17-equipo-centro-pokemon.js';
import ejercicio18 from '../ejercicios/18-equipo-fichas.js';
import ejercicio19 from '../ejercicios/19-funcion-entrenamiento.js';
import ejercicio20 from '../ejercicios/20-funcion-botiquin.js';
import ejercicio21 from '../ejercicios/21-funcion-dano.js';
import ejercicio22 from '../ejercicios/22-objeto-pokemon.js';
import ejercicio23 from '../ejercicios/23-clase-pokemon.js';

// Mundo mínimo con un Pokémon y una acción que lo muta, para probar la
// ejecución sin depender de un ejercicio concreto.
function mundoDePrueba() {
  const pokemon = { nombre: 'Pikachu', ataque: 50, vida: 100, vidaMaxima: 100 };
  return {
    variables: { pokemon },
    acciones: {
      golpear: () => {
        pokemon.vida -= 10;
      },
    },
  };
}

describe('ejecutarEnMundo', () => {
  it('ejecuta el código del alumno y deja mutadas las variables del mundo', () => {
    const mundo = mundoDePrueba();
    const resultado = ejecutarEnMundo(mundo, 'pokemon.ataque = 100;');
    expect(resultado.ok).toBe(true);
    expect(mundo.variables.pokemon.ataque).toBe(100);
  });

  it('expone las acciones como funciones que el código puede invocar', () => {
    const mundo = mundoDePrueba();
    ejecutarEnMundo(mundo, 'golpear();');
    expect(mundo.variables.pokemon.vida).toBe(90);
  });

  it('en modo estricto, asignar a algo no declarado falla (no crea un global)', () => {
    const mundo = mundoDePrueba();
    const resultado = ejecutarEnMundo(mundo, 'inexistente = 5;');
    expect(resultado.ok).toBe(false);
    expect(resultado.error.clave).toBeTruthy();
  });

  it('captura los errores de sintaxis en vez de lanzarlos', () => {
    const resultado = ejecutarEnMundo(mundoDePrueba(), 'pokemon.ataque = ;');
    expect(resultado.ok).toBe(false);
  });
});

// Ejercicio de condicional con dos casos (cura si está malherido, no toca si
// está en forma): la misma forma que usan los ejercicios reales, para probar
// la validación y la discriminación entre casos.
function ejercicioCondicional() {
  return {
    crearMundo(params) {
      const pokemon = { nombre: 'Charmander', ataque: 52, vida: params.vida, vidaMaxima: 100 };
      return {
        variables: { pokemon },
        acciones: {
          usarPocion: () => {
            pokemon.vida = pokemon.vidaMaxima;
          },
        },
      };
    },
    casos: [
      {
        descripcion: 'malherido',
        params: { vida: 15 },
        comprobar: (m) => m.variables.pokemon.vida === 100,
      },
      {
        descripcion: 'en forma',
        params: { vida: 90 },
        comprobar: (m) => m.variables.pokemon.vida === 90,
      },
    ],
  };
}

describe('ejecutarEjercicio', () => {
  it('se supera cuando el código pasa todos los casos', () => {
    const codigo = 'const { vida } = pokemon; if (vida < 20) { usarPocion(); }';
    const resultado = ejecutarEjercicio(ejercicioCondicional(), codigo);
    expect(resultado.superado).toBe(true);
    expect(resultado.motivo).toBe('superado');
  });

  it('una solución sin condición (curar siempre) falla un caso por incorrecto', () => {
    const resultado = ejecutarEjercicio(ejercicioCondicional(), 'usarPocion();');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
    expect(resultado.caso).toBe('en forma');
  });

  it('detecta un hueco ____ sin rellenar y lo reporta como error', () => {
    const codigo = 'const { vida } = pokemon; if (____) { usarPocion(); }';
    const resultado = ejecutarEjercicio(ejercicioCondicional(), codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('error');
    expect(resultado.error).toEqual({ clave: 'errores.hueco' });
  });

  it('valida un ejercicio real (07) con su solución correcta', () => {
    const codigo = 'const { vida } = pokemon;\nif (vida < 20) {\n  usarPocion();\n}';
    const resultado = ejecutarEjercicio(ejercicio07, codigo);
    expect(resultado.superado).toBe(true);
  });

  it('el andamiaje del ejercicio 07 (con hueco sin rellenar) no se da por superado', () => {
    const resultado = ejecutarEjercicio(ejercicio07, ejercicio07.codigoInicial);
    expect(resultado.superado).toBe(false);
  });
});

// Ejercicios nuevos de condicionales (09-11): dos ramas, cadena else if y
// operadores lógicos. En cada uno se valida la solución esperada y la
// solución mecánica que los casos deben descartar.
describe('ejecutarEjercicio · condicionales ampliados (09-11)', () => {
  it('el if/else (09) se supera curando o atacando según la vida', () => {
    const codigo = 'const { vida } = pokemon;\nif (vida < 40) {\n  usarPocion();\n} else {\n  atacar();\n}';
    expect(ejecutarEjercicio(ejercicio09, codigo).superado).toBe(true);
  });

  it('curar siempre (sin else) falla el caso del Bulbasaur en forma', () => {
    const resultado = ejecutarEjercicio(ejercicio09, 'usarPocion();');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('la cadena else if (10) se supera con el multiplicador de cada tipo', () => {
    const codigo = `const { tipo } = pokemonEnemigo;
let multiplicador;
if (tipo === "Fuego") {
  multiplicador = 2;
} else if (tipo === "Planta") {
  multiplicador = 0.5;
} else {
  multiplicador = 1;
}
atacar(multiplicador);`;
    expect(ejecutarEjercicio(ejercicio10, codigo).superado).toBe(true);
  });

  it('un multiplicador fijo (sin cadena) falla los casos de otros tipos', () => {
    const resultado = ejecutarEjercicio(ejercicio10, 'atacar(2);');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('los operadores lógicos (11) se superan uniendo las comparaciones con &&', () => {
    const codigo =
      'const { ataque, vida } = pokemon;\nconst { defensa } = pokemonEnemigo;\nif (ataque > defensa && vida > 0) {\n  golpear();\n}';
    expect(ejecutarEjercicio(ejercicio11, codigo).superado).toBe(true);
  });

  it('una sola comparación (ignorar la vida) falla el caso del Pikachu debilitado', () => {
    const codigo =
      'const { ataque, vida } = pokemon;\nconst { defensa } = pokemonEnemigo;\nif (ataque > defensa) {\n  golpear();\n}';
    const resultado = ejecutarEjercicio(ejercicio11, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('unir con || en vez de && falla (basta que se cumpla una)', () => {
    const codigo =
      'const { ataque, vida } = pokemon;\nconst { defensa } = pokemonEnemigo;\nif (ataque > defensa || vida > 0) {\n  golpear();\n}';
    expect(ejecutarEjercicio(ejercicio11, codigo).superado).toBe(false);
  });
});

// Ejercicio de bucle while (12). No se prueba aquí el bucle infinito: estos
// tests ejecutan el motor de forma síncrona (sin el Web Worker), así que un
// while(true) colgaría Vitest. La protección por timeout se verifica a mano en
// el navegador, donde el código corre en el worker.
describe('ejecutarEjercicio · bucle while (12)', () => {
  it('se supera golpeando con un while hasta tumbar al rival', () => {
    const codigo = 'while (pokemonEnemigo.vida > 0) {\n  golpear();\n}';
    const resultado = ejecutarEjercicio(ejercicio12, codigo);
    expect(resultado.superado).toBe(true);
  });

  it('una tanda fija de golpes (sin bucle) falla el caso con otra vida', () => {
    // Cinco golpes tumban al Meowth de 100, pero se pasan con el de 60: sin
    // bucle no sirve la misma cantidad para todos los casos.
    const codigo = 'golpear();\ngolpear();\ngolpear();\ngolpear();\ngolpear();';
    const resultado = ejecutarEjercicio(ejercicio12, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('el andamiaje (con hueco sin rellenar) no se da por superado', () => {
    const resultado = ejecutarEjercicio(ejercicio12, ejercicio12.codigoInicial);
    expect(resultado.superado).toBe(false);
  });
});

// Ejercicios de for (13-14): número fijo de vueltas y límite que viene de un
// dato (veces), que es lo que descarta escribir los golpes a mano.
describe('ejecutarEjercicio · bucle for (13-14)', () => {
  it('la Doble Patada (13) se supera con un for de dos vueltas', () => {
    const codigo = 'for (let patada = 1; patada <= 2; patada = patada + 1) {\n  patear();\n}';
    expect(ejecutarEjercicio(ejercicio13, codigo).superado).toBe(true);
  });

  it('pasarse de patadas deja la vida fuera del valor esperado y falla', () => {
    const codigo = 'for (let patada = 1; patada <= 3; patada = patada + 1) {\n  patear();\n}';
    expect(ejecutarEjercicio(ejercicio13, codigo).superado).toBe(false);
  });

  it('Golpes Furia (14) se supera comparando el contador con veces', () => {
    const codigo =
      'const { veces } = movimiento;\nfor (let golpe = 1; golpe <= veces; golpe = golpe + 1) {\n  golpear();\n}';
    expect(ejecutarEjercicio(ejercicio14, codigo).superado).toBe(true);
  });

  it('una tanda fija de golpes falla el caso con otro número de veces', () => {
    const resultado = ejecutarEjercicio(ejercicio14, 'golpear();\ngolpear();');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });
});

// Ejercicios del equipo Pokémon (15-18): la lista se recorre con bucle (15 y
// 16) y con los métodos de iteración forEach y map (17 y 18). Los casos con
// equipos de tamaño o composición distinta descartan las soluciones escritas
// a mano posición a posición.
describe('ejecutarEjercicio · equipo como lista (15-18)', () => {
  it('el recuento de debilitados (15) se supera recorriendo con for', () => {
    const codigo = `let debilitados = 0;
for (let i = 0; i < equipo.length; i = i + 1) {
  if (equipo[i].vida === 0) {
    debilitados = debilitados + 1;
  }
}
informar(debilitados);`;
    expect(ejecutarEjercicio(ejercicio15, codigo).superado).toBe(true);
  });

  it('informar un número fijo falla el caso con otras bajas', () => {
    const resultado = ejecutarEjercicio(ejercicio15, 'informar(1);');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('la búsqueda del máximo (16) elige al de más ataque esté donde esté', () => {
    const codigo = `let masFuerte = equipo[0];
for (let i = 1; i < equipo.length; i = i + 1) {
  if (equipo[i].ataque > masFuerte.ataque) {
    masFuerte = equipo[i];
  }
}
elegir(masFuerte);`;
    expect(ejecutarEjercicio(ejercicio16, codigo).superado).toBe(true);
  });

  it('elegir una posición a dedo falla el caso con el máximo en otra posición', () => {
    const resultado = ejecutarEjercicio(ejercicio16, 'elegir(equipo[2]);');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('el Centro Pokémon (17) cura a todo el equipo con forEach', () => {
    const codigo = 'equipo.forEach((miembro) => {\n  curar(miembro);\n});';
    expect(ejecutarEjercicio(ejercicio17, codigo).superado).toBe(true);
  });

  it('curar posición a posición falla con un equipo de otro tamaño', () => {
    const codigo = 'curar(equipo[0]);\ncurar(equipo[1]);\ncurar(equipo[2]);';
    const resultado = ejecutarEjercicio(ejercicio17, codigo);
    expect(resultado.superado).toBe(false);
  });

  it('la ficha del equipo (18) fabrica la lista nueva con map', () => {
    const codigo =
      'const fichas = equipo.map((miembro) => {\n  return miembro.nombre + " (" + miembro.tipo + ")";\n});\npresentar(fichas);';
    expect(ejecutarEjercicio(ejercicio18, codigo).superado).toBe(true);
  });

  it('map narra cada ficha en el registro de combate', () => {
    const mundo = ejercicio18.crearMundo(ejercicio18.paramsMuestra);
    ejecutarEnMundo(
      mundo,
      'presentar(equipo.map((miembro) => miembro.nombre + " (" + miembro.tipo + ")"));',
    );
    expect(instantaneaRegistro(mundo)[0]).toEqual({
      clave: 'registro.presentacion',
      params: { ficha: 'Bulbasaur (Planta)' },
    });
  });
});

// Ejercicio de definir y llamar una función (19). Patrón de llamadas
// prerrellenadas del tema funciones: el alumno escribe la definición, las
// llamadas del andamiaje la ejecutan y los casos comprueban el efecto sobre
// el mundo, como en cualquier otro ejercicio.
describe('ejecutarEjercicio · funciones, definir y llamar (19)', () => {
  it('se supera escribiendo el cuerpo de la función', () => {
    const codigo = ejercicio19.codigoInicial.replace(
      '  ____;\n  ____;',
      '  machacarSaco();\n  meditar();',
    );
    expect(ejecutarEjercicio(ejercicio19, codigo).superado).toBe(true);
  });

  it('entrenar fuera de la función (una sola vez) no supera los casos', () => {
    const codigo = `const { dias } = plan;
function entrenar() {}
machacarSaco();
meditar();
for (let dia = 1; dia <= dias; dia = dia + 1) {
  entrenar();
}`;
    const resultado = ejecutarEjercicio(ejercicio19, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('el andamiaje (huecos sin rellenar) no se da por superado', () => {
    expect(ejecutarEjercicio(ejercicio19, ejercicio19.codigoInicial).superado).toBe(false);
  });
});

// Ejercicio de parámetros (20): la misma función atiende a cada miembro del
// equipo que le pasa el forEach prerrellenado.
describe('ejecutarEjercicio · funciones con parámetros (20)', () => {
  it('se supera dando la poción solo a los malheridos', () => {
    const codigo = ejercicio20.codigoInicial
      .replace('if (____)', 'if (pokemon.vida < 30)')
      .replace('____;', 'darPocion(pokemon);');
    expect(ejecutarEjercicio(ejercicio20, codigo).superado).toBe(true);
  });

  it('dar la poción sin condición cura de más y no supera los casos', () => {
    const codigo = ejercicio20.codigoInicial
      .replace('if (____)', 'if (true)')
      .replace('____;', 'darPocion(pokemon);');
    const resultado = ejecutarEjercicio(ejercicio20, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('el andamiaje (huecos sin rellenar) no se da por superado', () => {
    expect(ejecutarEjercicio(ejercicio20, ejercicio20.codigoInicial).superado).toBe(false);
  });
});

// Ejercicio de valor de retorno (21): el return del alumno se aplica al mundo
// a través de las llamadas prerrellenadas contra dos rivales.
describe('ejecutarEjercicio · funciones con valor de retorno (21)', () => {
  it('se supera devolviendo ataque menos defensa', () => {
    const codigo = ejercicio21.codigoInicial.replace(
      'return ____;',
      'return atacante.ataque - defensor.defensa;',
    );
    expect(ejecutarEjercicio(ejercicio21, codigo).superado).toBe(true);
  });

  it('devolver un número fijo falla en el caso con otros stats', () => {
    const codigo = ejercicio21.codigoInicial.replace('return ____;', 'return 15;');
    const resultado = ejecutarEjercicio(ejercicio21, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('si falta la definición, la llamada prerrellenada avisa de nombre no definido', () => {
    const resultado = ejecutarEjercicio(ejercicio21, 'golpear(koffing, calcularDano(pokemon, koffing));');
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('error');
  });

  it('el andamiaje (huecos sin rellenar) no se da por superado', () => {
    expect(ejecutarEjercicio(ejercicio21, ejercicio21.codigoInicial).superado).toBe(false);
  });
});

// Ejercicio de objeto literal (22). El Pokémon lo inventa el alumno (nombre,
// tipo, ataque y la foto como URL en sprite); entrarEnCombate lo registra en
// mundo.variables (instantaneaCartas solo mira ahí) y narra la elección.
describe('ejecutarEjercicio · objeto literal (22)', () => {
  const solucion22 = `const miPokemon = {
  nombre: "Dracofuego",
  tipo: "Fuego",
  ataque: 70,
  sprite: "https://ejemplo.test/dracofuego.png",
};
entrarEnCombate(miPokemon);`;

  it('se supera inventando un objeto válido y metiéndolo en combate', () => {
    const resultado = ejecutarEjercicio(ejercicio22, solucion22);
    expect(resultado.superado).toBe(true);
  });

  it('el andamiaje (huecos sin rellenar) no se da por superado', () => {
    const resultado = ejecutarEjercicio(ejercicio22, ejercicio22.codigoInicial);
    expect(resultado.superado).toBe(false);
  });

  it('un sprite que no es una URL http(s) es incorrecto', () => {
    const codigo = solucion22.replace('"https://ejemplo.test/dracofuego.png"', '"dracofuego.png"');
    const resultado = ejecutarEjercicio(ejercicio22, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('rellenar un hueco de texto con "____" es incorrecto', () => {
    const codigo = solucion22.replace('"Dracofuego"', '"____"');
    const resultado = ejecutarEjercicio(ejercicio22, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('el Pokémon del alumno sale como carta normalizada y serializable', () => {
    const mundo = ejercicio22.crearMundo({});
    ejecutarEnMundo(mundo, solucion22);
    const cartas = instantaneaCartas(mundo);
    expect(cartas).toHaveLength(1);
    expect(cartas[0]).toMatchObject({
      nombre: 'Dracofuego',
      sprite: 'https://ejemplo.test/dracofuego.png',
      vida: 100,
      vidaMaxima: 100,
    });
    expect(() => structuredClone(cartas)).not.toThrow();
  });
});

// Ejercicio de clase con constructor (23): dos Pokémon inventados fabricados
// con new desde el mismo molde, con nombres distintos.
describe('ejecutarEjercicio · clase y constructor (23)', () => {
  const solucion23 = `class Pokemon {
  constructor(nombre, tipo, ataque, sprite) {
    this.nombre = nombre;
    this.tipo = tipo;
    this.ataque = ataque;
    this.sprite = sprite;
  }
}
const primero = new Pokemon("Dracofuego", "Fuego", 70, "https://ejemplo.test/dracofuego.png");
const segundo = new Pokemon("Burbujin", "Agua", 48, "https://ejemplo.test/burbujin.png");
entrarEnCombate(primero);
entrarEnCombate(segundo);`;

  it('se supera fabricando dos Pokémon distintos con la clase', () => {
    const resultado = ejecutarEjercicio(ejercicio23, solucion23);
    expect(resultado.superado).toBe(true);
  });

  it('dos Pokémon con el mismo nombre no lo superan (el molde da objetos distintos)', () => {
    const codigo = solucion23.replace('"Burbujin"', '"Dracofuego"');
    const resultado = ejecutarEjercicio(ejercicio23, codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.motivo).toBe('incorrecto');
  });

  it('el andamiaje (huecos sin rellenar) no se da por superado', () => {
    const resultado = ejecutarEjercicio(ejercicio23, ejercicio23.codigoInicial);
    expect(resultado.superado).toBe(false);
  });

  it('cada elección deja su entrada en el registro con el nombre inventado', () => {
    const mundo = ejercicio23.crearMundo({});
    ejecutarEnMundo(mundo, solucion23);
    expect(instantaneaRegistro(mundo)).toEqual([
      { clave: 'registro.eleccion', params: { nombre: 'Dracofuego' } },
      { clave: 'registro.eleccion', params: { nombre: 'Burbujin' } },
    ]);
  });
});

describe('instantaneaCartas', () => {
  it('solo saca como cartas los Pokémon del mundo (ignora otras variables)', () => {
    const mundo = {
      variables: {
        pokemon: { nombre: 'Pikachu', ataque: 50 },
        vida: 100,
        umbral: 20,
      },
    };
    const cartas = instantaneaCartas(mundo);
    expect(cartas).toHaveLength(1);
    expect(cartas[0].nombre).toBe('Pikachu');
  });

  it('devuelve copias planas, no las referencias del mundo (serializables)', () => {
    const pokemon = { nombre: 'Pikachu', ataque: 50 };
    const cartas = instantaneaCartas({ variables: { pokemon } });
    expect(cartas[0]).not.toBe(pokemon);
    expect(cartas[0]).toMatchObject({ nombre: 'Pikachu', ataque: 50 });
  });

  it('descarta los métodos que el alumno asigne a su Pokémon (deben poder cruzar el worker)', () => {
    const pokemon = { nombre: 'Eevee', ataque: 55, atacar: () => {} };
    const cartas = instantaneaCartas({ variables: { pokemon } });
    expect(cartas[0].atacar).toBeUndefined();
    expect(cartas[0].nombre).toBe('Eevee');
    // La garantía que importa: la instantánea sobrevive al structured clone
    // que usa postMessage (una función lo rompería con DataCloneError).
    expect(() => structuredClone(cartas)).not.toThrow();
  });

  it('completa con los valores por defecto un Pokémon a medio hacer (POO)', () => {
    const cartas = instantaneaCartas({ variables: { pokemon: { nombre: 'Eevee', ataque: 55 } } });
    expect(cartas[0]).toMatchObject({ vida: 100, vidaMaxima: 100, tipo: 'Normal' });
  });

  it('ordena los aliados antes que los rivales', () => {
    const mundo = {
      variables: {
        pokemonEnemigo: { nombre: 'Meowth', ataque: 45, rival: true },
        pokemon: { nombre: 'Pikachu', ataque: 50, rival: false },
      },
    };
    const cartas = instantaneaCartas(mundo);
    expect(cartas.map((c) => c.nombre)).toEqual(['Pikachu', 'Meowth']);
  });

  it('una variable que es una lista (el equipo) aporta sus Pokémon como cartas, en orden', () => {
    const mundo = {
      variables: {
        equipo: [
          { nombre: 'Bulbasaur', ataque: 49 },
          { nombre: 'Charmander', ataque: 52 },
          { nombre: 'Squirtle', ataque: 48 },
        ],
        umbral: 20,
      },
    };
    const cartas = instantaneaCartas(mundo);
    expect(cartas.map((c) => c.nombre)).toEqual(['Bulbasaur', 'Charmander', 'Squirtle']);
  });
});

describe('instantaneaRegistro', () => {
  it('devuelve la lista vacía en un mundo sin registro', () => {
    expect(instantaneaRegistro({ variables: {} })).toEqual([]);
  });

  it('las acciones de un ejercicio real (07) narran lo que el código llamó', () => {
    const mundo = ejercicio07.crearMundo({ vida: 15 });
    ejecutarEnMundo(mundo, 'const { vida } = pokemon; if (vida < 20) { usarPocion(); }');
    expect(instantaneaRegistro(mundo)).toEqual([
      { clave: 'registro.pocion', params: { nombre: 'Charmander' } },
    ]);
  });

  it('si la acción no llega a llamarse, el registro queda vacío', () => {
    const mundo = ejercicio07.crearMundo({ vida: 90 });
    ejecutarEnMundo(mundo, 'const { vida } = pokemon; if (vida < 20) { usarPocion(); }');
    expect(instantaneaRegistro(mundo)).toEqual([]);
  });

  it('un bucle deja una entrada por iteración (el registro hace visible el bucle)', () => {
    const mundo = ejercicio12.crearMundo({ vida: 100 });
    ejecutarEnMundo(mundo, 'while (pokemonEnemigo.vida > 0) { golpear(); }');
    const registro = instantaneaRegistro(mundo);
    expect(registro).toHaveLength(5);
    expect(registro[0]).toEqual({
      clave: 'registro.golpe',
      params: { atacante: 'Pikachu', defensor: 'Meowth', dano: 20 },
    });
  });

  it('devuelve copias serializables, no las referencias del mundo', () => {
    const mundo = ejercicio12.crearMundo({ vida: 60 });
    ejecutarEnMundo(mundo, 'golpear();');
    const registro = instantaneaRegistro(mundo);
    expect(registro[0]).not.toBe(mundo.registro[0]);
    expect(() => structuredClone(registro)).not.toThrow();
  });
});
