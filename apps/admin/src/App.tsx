import { InteractionsPage, InteractionDetailPage } from "./pages/InteractionPages";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { useAuth } from "./auth/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { DataHub } from "./pages/DataHub";
import { QueryAgentPage } from "./pages/QueryAgentPage";
import { VisitorsPage, VisitorDetailPage } from "./pages/VisitorPages";
import {
  SenderEmailsPage,
} from "./pages/StudioPages";
import { EmailStudioPage } from "./pages/EmailStudioPage";
import { AutomationEditorPage, AutomationsListPage, FlowsListPage } from "./pages/AutomationManagementPages";
import { VisualFlowEditorPage } from "./pages/VisualFlowBuilderPage";
import { SegmentBuilderPage, SegmentsListPage } from "./pages/SegmentsPages";
import { SegmentGuidedPage, SegmentModePage } from "./pages/SegmentGuidedPage";
import { IndividualList, IndividualCreate, IndividualDetail } from "./features/individuals/IndividualPages";
import { ProductsList, ProductsCreate, ProductsDetail } from "./features/products/ProductsPages";
import { LeadsList, LeadsCreate, LeadsDetail } from "./features/leads/LeadsPages";
import { ProspectsList, ProspectsCreate, ProspectsDetail } from "./features/prospects/ProspectsPages";
import { AccountsList, AccountsCreate, AccountsDetail } from "./features/accounts/AccountsPages";
import { ConsentsList, ConsentsCreate, ConsentsDetail } from "./features/consents/ConsentsPages";
import { UsersList, UsersCreate, UsersDetail } from "./features/users/UsersPages";
import { PageVisitsList, PageVisitsDetail } from "./features/page-visits/PageVisitsPages";
import { ContactRequestsList, ContactRequestsDetail } from "./features/contact-requests/ContactRequestsPages";
import { TripCartsList, TripCartsDetail } from "./features/trip-carts/TripCartsPages";
import { ChatList, ChatDetail } from "./features/chats/ChatPages";
import { WhatsappConversationsList, WhatsappConversationsDetail } from "./features/whatsapp-conversations/WhatsappConversationsPages";
import { WhatsappMessagesList, WhatsappMessagesDetail } from "./features/whatsapp-messages/WhatsappMessagesPages";
import { ChatMessagesList, ChatMessagesDetail } from "./features/chat-messages/ChatMessagesPages";
import { Activities, BeachClubs, NightClubs, Packs, Restaurants, Transportation, Villas } from "./features/catalog/IndependentCatalogPages";
import { EditorialStudio } from "./pages/EditorialPage";
import { WebsiteConfigurationPage } from "./pages/WebsiteConfigurationPage";
import { ProductCtaConfigurationPage } from "./pages/ProductCtaConfigurationPage";
import { OrdersList, OrderCreate, OrderDetail } from "./features/orders/OrdersPages";
import { ContactRequestPerformancePage, EmailPerformancePage, LiveChatPerformancePage, PageVisitPerformancePage } from "./features/performance/PerformancePages";

function entityRoutes({
  list: List,
  create: Create,
  detail: Detail,
  path,
}: {
  list: any;
  create?: any;
  detail: any;
  path: string;
}) {
  return (
    <>
      <Route path={`entities/${path}`} element={<List />} />
      {Create && <Route path={`entities/${path}/new`} element={<Create />} />}
      <Route path={`entities/${path}/:id`} element={<Detail />} />
    </>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="auth-loading">
        <div className="brand-mark">M</div>
        <span>Opening your workspace…</span>
      </div>
    );
  if (!user) return <LoginPage />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/data-hub" replace />} />
        <Route path="data-hub" element={<DataHub />} />
        <Route path="interactions" element={<InteractionsPage />} /><Route path="interactions/:id" element={<InteractionDetailPage />} />
        <Route path="query-agent" element={<QueryAgentPage />} />
        <Route path="visitors" element={<VisitorsPage />} />
        <Route path="visitors/:id" element={<VisitorDetailPage />} />
        <Route path="website" element={<Navigate to="/website/slideshow" replace />} />
        <Route path="website/slideshow" element={<WebsiteConfigurationPage />} />
        <Route path="website/seo" element={<EditorialStudio />} />
        <Route path="website/product-ctas" element={<ProductCtaConfigurationPage />} />
        <Route path="website-configuration" element={<Navigate to="/website/slideshow" replace />} />
        <Route path="email-studio" element={<EmailStudioPage />} />
        <Route path="segments" element={<SegmentsListPage />} />
        <Route path="segments/new" element={<SegmentModePage />} />
        <Route path="segments/new/guided" element={<SegmentGuidedPage />} />
        <Route path="segments/new/advanced" element={<SegmentBuilderPage />} />
        <Route path="segments/:id" element={<SegmentBuilderPage />} />
        <Route path="automation-studio/automations" element={<AutomationsListPage />} />
        <Route path="automation-studio/automations/new" element={<AutomationEditorPage />} />
        <Route path="automation-studio/automations/:id" element={<AutomationEditorPage />} />
        <Route path="automation-studio/flows" element={<FlowsListPage />} />
        <Route path="automation-studio/flows/new" element={<VisualFlowEditorPage />} />
        <Route path="automation-studio/flows/:id" element={<VisualFlowEditorPage />} />
        <Route path="setup/sender-emails" element={<SenderEmailsPage />} />
        <Route path="performance" element={<Navigate to="/performance/emails" replace />} />
        <Route path="performance/emails" element={<EmailPerformancePage />} />
        <Route path="performance/contact-requests" element={<ContactRequestPerformancePage />} />
        <Route path="performance/live-chats" element={<LiveChatPerformancePage />} />
        <Route path="performance/engagement" element={<Navigate to="/performance/contact-requests" replace />} />
        <Route path="performance/page-visits" element={<PageVisitPerformancePage />} />
        {entityRoutes({ list: IndividualList, create: IndividualCreate, detail: IndividualDetail, path: "individuals" })}
        {entityRoutes({ list: ProductsList, create: ProductsCreate, detail: ProductsDetail, path: "products" })}
        {entityRoutes({ list: Villas.List, create: Villas.Create, detail: Villas.Detail, path: "villas" })}
        {entityRoutes({ list: Restaurants.List, create: Restaurants.Create, detail: Restaurants.Detail, path: "restaurants" })}
        {entityRoutes({ list: BeachClubs.List, create: BeachClubs.Create, detail: BeachClubs.Detail, path: "beach-clubs" })}
        {entityRoutes({ list: NightClubs.List, create: NightClubs.Create, detail: NightClubs.Detail, path: "night-clubs" })}
        {entityRoutes({ list: Packs.List, create: Packs.Create, detail: Packs.Detail, path: "packs" })}
        {entityRoutes({ list: Activities.List, create: Activities.Create, detail: Activities.Detail, path: "activities" })}
        {entityRoutes({ list: Transportation.List, create: Transportation.Create, detail: Transportation.Detail, path: "transportation" })}
        {entityRoutes({ list: LeadsList, create: LeadsCreate, detail: LeadsDetail, path: "leads" })}
        {entityRoutes({ list: ProspectsList, create: ProspectsCreate, detail: ProspectsDetail, path: "prospects" })}
        {entityRoutes({ list: AccountsList, create: AccountsCreate, detail: AccountsDetail, path: "accounts" })}
        {entityRoutes({ list: ConsentsList, create: ConsentsCreate, detail: ConsentsDetail, path: "consents" })}
        {entityRoutes({ list: UsersList, create: UsersCreate, detail: UsersDetail, path: "users" })}
        {entityRoutes({ list: PageVisitsList, detail: PageVisitsDetail, path: "page-visits" })}
        {entityRoutes({ list: ContactRequestsList, detail: ContactRequestsDetail, path: "contact-requests" })}
        {entityRoutes({ list: TripCartsList, detail: TripCartsDetail, path: "trip-carts" })}
        {entityRoutes({ list: OrdersList, create: OrderCreate, detail: OrderDetail, path: "orders" })}
        <Route path="entities/chats" element={<ChatList />} />
        <Route path="chats/:id" element={<ChatDetail />} />
        {entityRoutes({ list: WhatsappConversationsList, detail: WhatsappConversationsDetail, path: "whatsapp-conversations" })}
        {entityRoutes({ list: WhatsappMessagesList, detail: WhatsappMessagesDetail, path: "whatsapp-messages" })}
        {entityRoutes({ list: ChatMessagesList, detail: ChatMessagesDetail, path: "chat-messages" })}
      </Route>
    </Routes>
  );
}
