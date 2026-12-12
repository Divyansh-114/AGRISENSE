import { createContext, useContext } from 'react'
export const Farm = createContext(null)
export const useFarm = () => useContext(Farm)
