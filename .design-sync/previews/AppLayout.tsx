import { AppLayout } from 'saudi-funds';

// The app shell: SlateNav + a routed <Outlet/> + Footer. Rendered plain so it
// uses the DS bundle's own router (populated by the provider's MemoryRouter).
// The <Outlet/> has no matching child route here, so the body is the empty
// shell between the navy nav and the disclaimer footer.
export function Shell() {
  return <AppLayout />;
}
