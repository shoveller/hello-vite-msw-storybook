import './App.css'
import {useQuery} from "@tanstack/react-query";

function App() {
  const { data, isError, isLoading } =useQuery({
      queryKey: ['pokelist'],
      queryFn: () => fetch('https://pokeapi.co/api/v2/pokemon?limit=10&offset=0').then(res => res.json())
  })

  if (isLoading){
      return <>로딩</>
  }

  if (isError) {
      return <>에러</>
  }

  return (
    <>
        {JSON.stringify(data)}
    </>
  )
}

export default App
