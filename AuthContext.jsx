import {createContext,useContext,useEffect,useState} from "react";
import {api,getToken} from "../api";
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true);
 useEffect(()=>{if(getToken())api("/auth/me").then(d=>setUser(d.user)).catch(()=>localStorage.removeItem("hirehub_token")).finally(()=>setLoading(false));else setLoading(false)},[]);
 const login=async credentials=>{const d=await api("/auth/login",{method:"POST",body:JSON.stringify(credentials)});localStorage.setItem("hirehub_token",d.token);setUser(d.user);return d.user};
 const register=async data=>{const d=await api("/auth/register",{method:"POST",body:JSON.stringify(data)});localStorage.setItem("hirehub_token",d.token);setUser(d.user);return d.user};
 const logout=()=>{localStorage.removeItem("hirehub_token");setUser(null)};
 return <AuthContext.Provider value={{user,loading,login,register,logout,setUser}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
