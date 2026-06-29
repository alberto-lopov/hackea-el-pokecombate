import { describe, it, expect } from 'vitest';
import { ejecutarEnMundo, ejecutarEjercicio } from './ejecutar.js';
import ejercicio03 from '../ejercicios/03-condicional-pocion.js';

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
    expect(resultado.mensaje).toBeTruthy();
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
    exito: '¡bien!',
    pista: 'la condición es vida < 20',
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
    expect(resultado.mensaje).toBe('¡bien!');
  });

  it('una solución sin condición (curar siempre) falla un caso y devuelve la pista', () => {
    const resultado = ejecutarEjercicio(ejercicioCondicional(), 'usarPocion();');
    expect(resultado.superado).toBe(false);
    expect(resultado.mensaje).toBe('la condición es vida < 20');
    expect(resultado.caso).toBe('en forma');
  });

  it('detecta un hueco ____ sin rellenar y lo reporta como tal', () => {
    const codigo = 'const { vida } = pokemon; if (____) { usarPocion(); }';
    const resultado = ejecutarEjercicio(ejercicioCondicional(), codigo);
    expect(resultado.superado).toBe(false);
    expect(resultado.mensaje).toMatch(/hueco/);
  });

  it('valida un ejercicio real (03) con su solución correcta', () => {
    const codigo = 'const { vida } = pokemon;\nif (vida < 20) {\n  usarPocion();\n}';
    const resultado = ejecutarEjercicio(ejercicio03, codigo);
    expect(resultado.superado).toBe(true);
  });

  it('el andamiaje del ejercicio 03 (con hueco sin rellenar) no se da por superado', () => {
    const resultado = ejecutarEjercicio(ejercicio03, ejercicio03.codigoInicial);
    expect(resultado.superado).toBe(false);
  });
});
