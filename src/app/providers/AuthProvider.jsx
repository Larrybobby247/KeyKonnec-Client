import {createContext,useContext,useState,useEffect,useCallback} from 'react';import {api,setDemoToken} from '../../services/api';import {setCacheScope,clearCache} from '../../components/ui';
export const Ctx=createContext(null);export const useAccess=()=>useContext(Ctx);
// Loads who the user is and what their role and plan allow, straight from the backend.
// With `demoToken`, it loads the access rights of that demo environment instead (no login needed).
export function AuthProvider({children,demoToken}){
 const [access,setA]=useState(null),[loading,setL]=useState(true);
 const reload=useCallback(()=>api.get('/me/access').then(r=>{setCacheScope(r.data.demo?'demo:'+r.data.demoInfo.id:(r.data.user&&r.data.user.id));setA(r.data)}).catch(()=>setA(null)).finally(()=>setL(false)),[]);
 useEffect(()=>{clearCache();setDemoToken(demoToken||'');setCacheScope(demoToken?'demo:'+demoToken:'public');reload();return()=>{if(demoToken)setDemoToken('')}},[demoToken,reload]);
 const logout=async()=>{if(demoToken){setA(null);return}await api.post('/auth/logout').catch(()=>{});clearCache();setCacheScope('public');setA(null)};
 return <Ctx.Provider value={{access,loading,reload,logout}}>{children}</Ctx.Provider>}
