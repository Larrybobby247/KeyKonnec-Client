import {Suspense,useEffect,useState} from 'react';import {useParams,Routes,Route,Navigate} from 'react-router-dom';import {customerRoutes} from '../../app/router';import CustomerLayout from '../../layouts/CustomerLayout';import AppLoader from '../../components/ui/AppLoader';import DemoNotice from '../../components/demo/DemoNotice';import {session} from '../../services/demo';
// The guest-facing booking website of a demo environment. It uses the same public website pages and components as a real
// hotel website, but every call goes to /demo/<token>/site/... and payments are simulated.
export default function DemoSite(){
 const {token}=useParams(),[info,setInfo]=useState(null),[bad,setBad]=useState('');
 useEffect(()=>{let on=true;session(token).then(r=>{if(on)setInfo(r.data)}).catch(e=>{if(on)setBad((e.response&&e.response.data&&e.response.data.error)||'not_found')});return()=>{on=false}},[token]);
 if(bad)return <DemoNotice kind={bad}/>;
 if(!info)return <AppLoader label="Loading demo website"/>;
 return <Suspense fallback={<AppLoader/>}><Routes><Route path="/" element={<CustomerLayout demoToken={token} base={`/demo/${token}/book`}/>}>{customerRoutes()}</Route><Route path="*" element={<Navigate to={`/demo/${token}/book`} replace/>}/></Routes></Suspense>}
