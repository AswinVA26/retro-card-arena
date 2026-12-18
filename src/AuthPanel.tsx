import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, updateProfile, type User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';
import { Capacitor } from '@capacitor/core';

type PlayerStats = { wins:number; losses:number; draws:number; matches:number; xp:number; level:number; awards:string[] };
const emptyStats:PlayerStats = { wins:0, losses:0, draws:0, matches:0, xp:0, level:1, awards:[] };
const awardNames:Record<string,string> = {
  first_win:'First Victory', ten_matches:'Arena Regular', ten_wins:'Champion x10'
};

export default function AuthPanel({onPlayerNameChange}:{onPlayerNameChange:(name:string)=>void}) {
  const [user,setUser]=useState<User|null>(null);
  const [stats,setStats]=useState<PlayerStats>(emptyStats);
  const [profile,setProfile]=useState({displayName:'',bio:''});
  const [open,setOpen]=useState(false);
  const [editing,setEditing]=useState(false);
  const [busy,setBusy]=useState(false);
  const [profileReady,setProfileReady]=useState(false);
  const [message,setMessage]=useState('');
  const nameCallback=useRef(onPlayerNameChange);
  useEffect(()=>{nameCallback.current=onPlayerNameChange},[onPlayerNameChange]);

  useEffect(()=>{
    let stopProfile:(()=>void)|undefined;
    const stopAuth=onAuthStateChanged(auth,current=>{
      stopProfile?.();
      setUser(current);
      setProfileReady(false);
      setMessage('');
      if(current){
        const ref=doc(db,'users',current.uid);
        getDoc(ref).then(async snap=>{
          if(!snap.exists()) {
            await setDoc(ref,{
              displayName:current.displayName||'ARENA PLAYER',
              photoURL:current.photoURL||'',
              bio:'',
              stats:emptyStats,
              createdAt:serverTimestamp(),
              updatedAt:serverTimestamp()
            });
          }
          setProfileReady(true);
        }).catch(error=>{
          setProfileReady(false);
          setMessage(error instanceof Error ? error.message : 'Could not create player profile. Check that Firestore is enabled and its rules are published.');
        });
        stopProfile=onSnapshot(ref,snap=>{
          const data=snap.data();
          if(!data)return;
          const name=String(data.displayName||current.displayName||'ARENA PLAYER');
          setProfile({displayName:name,bio:String(data.bio||'')});
          const s=data.stats||{};
          setStats({
            wins:Number(s.wins||0),losses:Number(s.losses||0),draws:Number(s.draws||0),
            matches:Number(s.matches||0),xp:Number(s.xp||0),level:Number(s.level||1),
            awards:Array.isArray(s.awards)?s.awards:[]
          });
          nameCallback.current(name.slice(0,16).toUpperCase());
        },error=>setMessage(error.message||'Could not load player profile.'));
      } else {
        setStats(emptyStats);setProfile({displayName:'',bio:''});setProfileReady(false);
        nameCallback.current('PLAYER ONE');
      }
      window.dispatchEvent(new Event('rca-auth-changed'));
    });
    return ()=>{stopAuth();stopProfile?.()};
  },[]);

  const login=async()=>{
    if(Capacitor.isNativePlatform()){setMessage('Native Google sign-in needs Android/iOS Firebase app registration. Please sign in on the web version for now.');return;}
    setBusy(true);setMessage('');
    try{await signInWithPopup(auth,googleProvider);setMessage('Google account connected.');}
    catch(e){setMessage(e instanceof Error?e.message:'Google sign-in failed.');}
    finally{setBusy(false);}
  };
  const save=async()=>{
    if(!user)return;
    if(!profileReady){setMessage('Your player profile is still loading. Please wait a moment and try again.');return;}
    const displayName=profile.displayName.trim().slice(0,24);
    if(!displayName){setMessage('Enter a display name.');return;}
    setBusy(true);
    try{
      await updateDoc(doc(db,'users',user.uid),{displayName,bio:profile.bio.trim().slice(0,120),updatedAt:serverTimestamp()});
      await updateProfile(user,{displayName});
      nameCallback.current(displayName.slice(0,16).toUpperCase());
      setEditing(false);setMessage('Profile saved.');
    }catch(e){
      const code=(e as {code?:string})?.code;
      if(code==='permission-denied') setMessage('Firestore blocked this save. In Firebase Console -> Firestore Database -> Rules, publish the current firestore.rules from GitHub.');
      else if(code==='not-found') setMessage('Your player profile document is missing. Sign out and sign in again to recreate it.');
      else setMessage(e instanceof Error?e.message:'Could not save profile.');
    }
    finally{setBusy(false);}
  };
  return <div className="account-area">
    <button className="account-trigger" onClick={()=>setOpen(v=>!v)}>{user?.photoURL?<img src={user.photoURL} alt=""/>:<span>◎</span>}<b>{user?profile.displayName||'PLAYER':'SIGN IN'}</b><i>{open?'▴':'▾'}</i></button>
    {open&&<div className="account-popover">
      {!user?<><h3>JOIN THE <em>ARENA</em></h3><p>Sign in to save your player profile, match record and awards across devices.</p><button className="btn primary account-google" disabled={busy} onClick={login}>G CONTINUE WITH GOOGLE</button></>:<>
        <div className="account-heading">{user.photoURL&&<img src={user.photoURL} alt=""/>}<div><b>{profile.displayName}</b><small>{user.email}</small></div></div>
        <div className="account-level"><span>LEVEL {stats.level}</span><b>{stats.xp} XP</b></div>
        <div className="account-stats"><div><b>{stats.wins}</b><small>WINS</small></div><div><b>{stats.losses}</b><small>LOSSES</small></div><div><b>{stats.draws}</b><small>DRAWS</small></div><div><b>{stats.matches}</b><small>MATCHES</small></div></div>
        <div className="account-awards"><b>AWARDS</b>{stats.awards.length?stats.awards.map(a=><span key={a}>🏅 {awardNames[a]||a}</span>):<small>Play online matches to earn your first award.</small>}</div>
        {editing?<div className="profile-edit"><label>DISPLAY NAME</label><input maxLength={24} value={profile.displayName} onChange={e=>setProfile(p=>({...p,displayName:e.target.value}))}/><label>BIO</label><textarea maxLength={120} value={profile.bio} onChange={e=>setProfile(p=>({...p,bio:e.target.value}))}/><button className="btn primary" disabled={busy||!profileReady} onClick={save}>{!profileReady?'LOADING PROFILE…':busy?'SAVING…':'SAVE PROFILE'}</button></div>:<button className="account-secondary" onClick={()=>setEditing(true)}>EDIT PROFILE</button>}
        <button className="account-secondary" onClick={()=>signOut(auth)}>SIGN OUT</button>
      </>}
      {message&&<small className="account-message">{message}</small>}
    </div>}
  </div>;
}
