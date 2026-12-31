import {Suspense,useEffect,useState} from 'react';import {useParams,Routes,Route,Navigate} from 'react-router-dom';
import {AuthProvider,useAccess} from '../../app/providers/AuthProvider';import {ShellSkeleton} from '../../components/ui';import AppLoader from '../../components/ui/AppLoader';import HotelDashboardLayout from '../../layouts/HotelDashboardLayout';import DemoNotice from '../../components/demo/DemoNotice';import {DemoWhatsAppPane} from '../../components/demo/DemoWhatsApp';import {session} from '../../services/demo';
import Overview from '../hotel/Overview';import Reservations from '../hotel/Reservations';import CalendarPage from '../hotel/Calendar';import Rooms from '../hotel/Rooms';import RoomEditor from '../hotel/RoomEditor';import Guests from '../hotel/Guests';import WebsiteOverview from '../hotel/WebsiteOverview';import EditWebsite from '../hotel/EditWebsite';import GalleryImages from '../hotel/GalleryImages';import PublicWebsiteLink from '../hotel/PublicWebsiteLink';import Payments from '../hotel/Payments';import StaffRoles from '../hotel/StaffRoles';import Reports from '../hotel/Reports';import Branches from '../hotel/Branches';import Notifications from '../hotel/Notifications';import Settings from '../hotel/Settings';
// Pages that only render when the demo's access rights include them (the demo API enforces the same rules).
const Guard=({id,children})=>{const {access}=useAccess();return access&&access.permissions.includes(id)?children:<div className="card p-8 text-center max-w-md mx-auto mt-10"><h1 className="font-display text-2xl">Not available</h1><p className="text-muted text-sm mt-2">This page is not part of the demo.</p></div>};
const G=(id,el)=><Guard id={id}>{el}</Guard>;
const DemoOnly=({title,children})=><div className="card p-6 max-w-xl"><h1 className="font-display text-2xl">{title}</h1><p className="text-sm text-muted mt-2">{children}</p></div>;
function DemoRoutes({token}){
 return <Routes>
  <Route path="/dashboard" element={<AuthProvider demoToken={token}><Suspense fallback={<ShellSkeleton/>}><HotelDashboardLayout/></Suspense></AuthProvider>}>
   <Route index element={<Overview/>}/><Route path="reservations" element={G('reservations',<Reservations/>)}/><Route path="calendar" element={G('calendar',<CalendarPage/>)}/><Route path="rooms" element={G('rooms',<Rooms/>)}/><Route path="rooms/new" element={G('rooms',<RoomEditor/>)}/><Route path="rooms/:id" element={G('rooms',<RoomEditor/>)}/><Route path="guests" element={G('guests',<Guests/>)}/>
   <Route path="website" element={G('website_overview',<WebsiteOverview/>)}/><Route path="website/edit" element={G('website_edit',<EditWebsite/>)}/><Route path="website/gallery" element={G('website_gallery',<GalleryImages/>)}/><Route path="website/link" element={G('website_link',<PublicWebsiteLink/>)}/>
   <Route path="payments" element={G('payments',<Payments/>)}/><Route path="staff" element={G('staff',<StaffRoles/>)}/><Route path="reports" element={G('reports',<Reports/>)}/><Route path="branches" element={G('branches',<Branches/>)}/><Route path="notifications" element={G('notifications',<Notifications/>)}/><Route path="settings" element={G('settings',<Settings/>)}/>
   <Route path="whatsapp-sim" element={G('whatsapp',<DemoWhatsAppPane token={token} hotelName={''}/>)}/>
   <Route path="subscription" element={<DemoOnly title="Subscription and billing">Plan changes and billing live in the real KeyKonnec dashboard. They are switched off in the demo. Use "Contact KeyKonnec" to activate a real account.</DemoOnly>}/>
   <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
 </Routes>}
// The demo dashboard: the same KeyKonnec dashboard pages and API, opened with the demo's share token instead of a login.
// Navigation stays inside an in-memory router (created in App.jsx around this page, because React Router allows only one
// router in a tree), so the browser address always stays on /demo/<token>.
export default function DemoDashboard({token:fixedToken}){
 const params=useParams(),token=fixedToken||params.token,[info,setInfo]=useState(null),[bad,setBad]=useState('');
 useEffect(()=>{let on=true;session(token).then(r=>{if(on)setInfo(r.data)}).catch(e=>{if(on)setBad((e.response&&e.response.data&&e.response.data.error)||'not_found')});return()=>{on=false}},[token]);
 if(bad)return <DemoNotice kind={bad}/>;
 if(!info)return <AppLoader label="Opening your demo"/>;
 return <DemoRoutes token={token}/>}
