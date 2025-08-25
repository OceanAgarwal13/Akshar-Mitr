import React, { createContext, useContext, useReducer } from 'react';
const AppContext = createContext();

const initialState = {
  childProfiles: [],
  activeProfile: null,
  audioChunks: [],
  handwritingImage: null,
  gazeData: [],
  riskScore: null,
   userEmail: '',       
  childName: '',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PROFILE':
      return { ...state, activeProfile: action.payload };
    case 'SET_AUDIO':
      return { ...state, audioChunks: action.payload };
    case 'SET_IMAGE':
      return { ...state, handwritingImage: action.payload };
    case 'SET_GAZE':
      return { ...state, gazeData: action.payload };
    case 'SET_SCORE':
      return { ...state, riskScore: action.payload };
       case 'SET_EMAIL':
      return { ...state, userEmail: action.payload };   // 🆕
    case 'SET_CHILD_NAME':
      return { ...state, childName: action.payload }; 
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => useContext(AppContext);