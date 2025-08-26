import { useEffect, useState } from "react";
import axios from "axios";
import "./PokemonList.css";
import Pokemon from "../Pokemon/Pokemon";

function PokemonList() {
    const [pokemonListState, setPokemonListState] = useState({
        pokemonList: [],
        isLoading: true,
        pokedexUrl: "https://pokeapi.co/api/v2/pokemon?limit=30",
        nextUrl: "",
        prevUrl: ""
    });

    async function downloadPokemons() {
        setPokemonListState((state) => ({ ...state, isLoading: true }));

        const response = await axios.get(pokemonListState.pokedexUrl);
        const pokeListResult = response.data.results;

        setPokemonListState((state) => ({
            ...state,
            nextUrl: response.data.next,
            prevUrl: response.data.previous
        }));

        const pokemonResultPromises = pokeListResult.map((pokemon) =>
            axios.get(pokemon.url)
        );
        const pokemonData = await axios.all(pokemonResultPromises);

        const finalPokemonList = pokemonData.map((pokeData) => {
            const pokemon = pokeData.data;
            return {
                id: pokemon.id,
                name: pokemon.name,
                image: pokemon.sprites.other?.dream_world.front_default || pokemon.sprites.front_default,
                types: pokemon.types
            };
        });

        setPokemonListState((state) => ({
            ...state,
            pokemonList: finalPokemonList,
            isLoading: false
        }));
    }

    useEffect(() => {
        downloadPokemons();
    }, [pokemonListState.pokedexUrl]);

    return (
        <div className="pokemon-List-wrapper">
            <div className="pokemon-wrapper">
                {pokemonListState.isLoading
                    ? "Loading...."
                    : pokemonListState.pokemonList.map((p) => (
                          <Pokemon key={p.id} name={p.name} image={p.image} id={p.id} />
                      ))}
            </div>

            <div className="controls">
                <button
                    disabled={pokemonListState.prevUrl === null}
                    onClick={() => {
                        const urlToSet = pokemonListState.prevUrl;
                        setPokemonListState({
                            ...pokemonListState,
                            pokedexUrl: urlToSet
                        });
                    }}
                >
                    Prev
                </button>

                <button
                    disabled={pokemonListState.nextUrl === null}
                    onClick={() => {
                        const urlToSet = pokemonListState.nextUrl;
                        setPokemonListState({
                            ...pokemonListState,
                            pokedexUrl: urlToSet
                        });
                    }}
                >
                    Next
                </button>
            </div>
        </div>
    );
}

export default PokemonList;
