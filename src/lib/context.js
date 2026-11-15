import { createContext, useContext } from 'react'
export const GardenContext = createContext(null)
export const useGarden = () => useContext(GardenContext)
