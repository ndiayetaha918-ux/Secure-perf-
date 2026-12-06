import { createContext, useContext } from 'react'
import type { Dict } from '../content/types'
import { fr } from '../content/fr'

export const DictContext = createContext<Dict>(fr)
export const useDict = () => useContext(DictContext)
