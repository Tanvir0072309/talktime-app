# TalkTime - Screen Inventory & UI Brand Kit

> Source: `frontend/app/**` (Expo Router file-based routes), `tailwind.config.js`, `constants/Colors.ts`, `components/ui/*`, `app.json`. Role access is taken from `app/(tabs)/_layout.tsx`, nested `_layout.tsx` guards and in-screen `role ===` checks.

![TalkTime Mobile logo](assets/logo.png)

## 1. Total screen count

| Measure | Count |
|---|---|
| Route files under `app/` | **141** |
| - Layout files (`_layout.tsx`, navigation containers, no UI of their own) | 29 |
| - Screen files (`.tsx`, not layouts) | 112 |
| - Of those, not real screens (HTML shell, redirects, placeholders) | 5 |
| **Total distinct screens a user can see** | **107** |
| Duplicated screens (same feature mounted twice, see 1.2) | 20 |
| Unique screen *purposes* after removing duplicates | 87 |
| Public (pre-login / system) screens | 8 |
| Screens ADMIN can open | **92** |
| Screens STORE_MANAGER can open | **84** |
| Screens EMPLOYEE can open | **71** |

*A role can open public screens too: add 8 to each role total if you want the all-in figure.*

### 1.1 Not counted as screens

| File | What it is |
|---|---|
| `app/+html.tsx` | Web-only HTML shell (not a visible screen) |
| `app/_redirect.tsx` | Role-based redirect after login (no UI) |
| `app/(tabs)/crm/index.tsx` | Redirect to CRM dashboard (no UI) |
| `app/modal.tsx` | Placeholder modal (text 'Modal') |
| `app/modal/add_action.tsx` | Empty dummy view (placeholder for the centre tab button) |

### 1.2 Duplicate screen sets

The same feature is mounted in more than one place so each role area keeps its own navigation stack:

- **CRM vs Sales mirrors:** 12 files under `crm/` (leads, follow-ups, campaigns, templates, activities, notifications) have a twin under `sales/`. 6 twin pairs are byte-identical; the other 6 differ slightly (profile screens, activities, notifications).
- **Customers:** 4 files in `customers/` mirror `sales/customers/` (differ).
- **Discount requests:** 4 files in `admin-home/discountRequest/` mirror `sales/discountRequest/` (differ; admin gets its own admin-styled copy).
- **Home dashboards:** `admin-home/*` and `manager-home/*` each have Dashboard, Analytics, Tasks, NewPhoneInventory, OldPhoneInventory and index - same names, different files.

Maintenance note: every change to a mirrored screen has to be made in both copies.

### 1.3 Screens per area

| Area | Screens |
|---|---|
| Admin Home | 10 |
| CRM - Activities | 1 |
| CRM - Campaigns | 3 |
| CRM - Dashboard | 4 |
| CRM - Follow-ups | 1 |
| CRM - Leads | 3 |
| CRM - Notifications | 1 |
| CRM - Templates | 3 |
| Customers | 4 |
| Employee Home | 1 |
| Store Manager Home | 6 |
| New Phone Inventory | 4 |
| Old Phone / Trade-in | 4 |
| Purchase | 1 |
| Quick Action | 1 |
| Sales Core | 4 |
| Sales - Activities | 1 |
| Sales - New Sale Wizard | 5 |
| Sales - Campaigns | 3 |
| Sales - Customers | 4 |
| Sales - Discount Requests | 4 |
| Sales - Follow-ups | 1 |
| Sales - Leads | 3 |
| Sales - Notifications | 1 |
| Sales - Templates | 3 |
| Settings | 12 |
| Stores | 6 |
| Users / Staff | 5 |
| System | 1 |
| Authentication | 7 |
| **Total** | **107** |

## 2. UI brand kit

### 2.1 Identity

| Item | Value | Source |
|---|---|---|
| App name | Talktime App (logo reads *TALK TIME MOBILE*) | `app.json` |
| Tagline | Gujarati: *badhu shakya chhe* ("everything is possible") | `assets/images/logo.png` |
| Logo mark | Speech bubble inside a rounded square, split purple (top) and yellow (bottom) | `logo.png`, `light-logo.png`, `dark-logo.png` |
| App icon / adaptive icon | `icon.png`, `adaptive-icon.png` (adaptive bg `#FFFFFF`) | `app.json` |
| Splash | `splash.png`, resizeMode `cover`, background `#6B46C1` | `app.json` |
| Orientation / scheme | Portrait, deep-link scheme `talktime`, UI style `automatic` (light + dark) | `app.json` |
| Fonts | System font for all UI; `SpaceMono-Regular` registered as `mono` only | `tailwind.config.js` |
| Icon sets | `@expo/vector-icons` FontAwesome (30 imports) and MaterialIcons (1) | components/app |
| Styling system | NativeWind (Tailwind classes) + `components/ui/Kit.tsx` primitives | `tailwind.config.js` |

### 2.2 Brand colours (Tailwind theme tokens)

| Swatch | Hex | Token | Intended use |
|---|---|---|---|
| <span style="display:inline-block;width:46px;height:18px;background:#6D00D9;border:1px solid #bbb;border-radius:3px"></span> | `#6D00D9` | primary | Brand purple: buttons, active tab, links |
| <span style="display:inline-block;width:46px;height:18px;background:#FFFFFF;border:1px solid #bbb;border-radius:3px"></span> | `#FFFFFF` | primary-foreground | Text on primary |
| <span style="display:inline-block;width:46px;height:18px;background:#A78BFA;border:1px solid #bbb;border-radius:3px"></span> | `#A78BFA` | secondary | Violet-400 secondary actions, inactive tab icon |
| <span style="display:inline-block;width:46px;height:18px;background:#F7D141;border:1px solid #bbb;border-radius:3px"></span> | `#F7D141` | accent | Brand yellow (matches logo) |
| <span style="display:inline-block;width:46px;height:18px;background:#1A1A1A;border:1px solid #bbb;border-radius:3px"></span> | `#1A1A1A` | accent-foreground | Text on accent |
| <span style="display:inline-block;width:46px;height:18px;background:#FEF7DB;border:1px solid #bbb;border-radius:3px"></span> | `#FEF7DB` | background | Cream page background (token) |
| <span style="display:inline-block;width:46px;height:18px;background:#EDE9FE;border:1px solid #bbb;border-radius:3px"></span> | `#EDE9FE` | card / popover | Violet-100 surfaces |
| <span style="display:inline-block;width:46px;height:18px;background:#1E1B4B;border:1px solid #bbb;border-radius:3px"></span> | `#1E1B4B` | card-foreground | Indigo-950 text on cards |
| <span style="display:inline-block;width:46px;height:18px;background:#DDD6FE;border:1px solid #bbb;border-radius:3px"></span> | `#DDD6FE` | border / input | Violet-200 borders |
| <span style="display:inline-block;width:46px;height:18px;background:#4C1D95;border:1px solid #bbb;border-radius:3px"></span> | `#4C1D95` | foreground | Violet-900 text |
| <span style="display:inline-block;width:46px;height:18px;background:#E0E7FF;border:1px solid #bbb;border-radius:3px"></span> | `#E0E7FF` | muted | Indigo-100 muted surface |
| <span style="display:inline-block;width:46px;height:18px;background:#6B7280;border:1px solid #bbb;border-radius:3px"></span> | `#6B7280` | muted-foreground | Grey-500 secondary text |
| <span style="display:inline-block;width:46px;height:18px;background:#7C3AED;border:1px solid #bbb;border-radius:3px"></span> | `#7C3AED` | ring | Violet-600 focus ring |
| <span style="display:inline-block;width:46px;height:18px;background:#DC2626;border:1px solid #bbb;border-radius:3px"></span> | `#DC2626` | destructive | Red-600 delete / danger |

### 2.3 Logo colours and runtime theme (`constants/Colors.ts`)

| Swatch | Hex | Role |
|---|---|---|
| <span style="display:inline-block;width:46px;height:18px;background:#59397A;border:1px solid #bbb;border-radius:3px"></span> | `#59397A` | Logo purple / tab tint (light and dark) |
| <span style="display:inline-block;width:46px;height:18px;background:#F5F3FF;border:1px solid #bbb;border-radius:3px"></span> | `#F5F3FF` | Light background (Violet-50) |
| <span style="display:inline-block;width:46px;height:18px;background:#1E1B4B;border:1px solid #bbb;border-radius:3px"></span> | `#1E1B4B` | Dark background (Violet-900) |
| <span style="display:inline-block;width:46px;height:18px;background:#FDE68A;border:1px solid #bbb;border-radius:3px"></span> | `#FDE68A` | Dark text (light amber) |
| <span style="display:inline-block;width:46px;height:18px;background:#A78BFA;border:1px solid #bbb;border-radius:3px"></span> | `#A78BFA` | Tab icon default |

### 2.4 Colours most used in screens (measured)

Counts of Tailwind classes/hex literals across `app/` and `components/`. Screens are overwhelmingly grey/neutral with brand purple as the accent:

| Colour | Uses | Typical role |
|---|---|---|
| `text-gray-900` | 669 | Primary text (light) |
| `text-gray-400` | 537 | Muted text / placeholder |
| `text-gray-500` | 461 | Secondary text |
| `bg-gray-900` | 342 | Dark-mode surface |
| `border-gray-200` | 327 | Light borders |
| `bg-gray-50` | 204 | Light page background |
| `text-red-500` | 93 | Errors / required |
| `bg-violet-900` | 42 | Badges / accents |
| `#9CA3AF` | 148 | Hex: icons, inactive |
| `#8B5CF6` | 37 | Hex: violet accent |
| `#10B981` | 27 | Hex: success green |
| `#EF4444` | 32 | Hex: danger red |

### 2.5 Components (design-system primitives)

| Group | Components |
|---|---|
| `components/ui` | Button, InputField, Dropdown, PickerModal, Kit (Card, Section, ProgressBar, PrimaryButton, Chip, ToggleRow, OptionTile) |
| `components/common` | CommonHeader, SearchBar, FilterModal, ActiveFilters, FormModal, ItemList, IndexActionBar, PaginationControls, ActionSelectionModal, DeleteConfirmationModal, AdminExportModal, BrandSelector, EmployeeSelector, StoreSelector, Logout |
| `components/feedback` | AsyncState, CardSkeleton, DetailSkeleton, FullScreenSkeleton, ListSkeleton, SkeletonBlock |
| `components/wizard` | useWizard (multi-step sale wizard hook) |

**Button variants:** primary, secondary, ternary, transparent, outline, success, danger, default, disabled. **Sizes:** extra-small, small, medium, large.

### 2.6 Shape, spacing and chrome

| Element | Spec |
|---|---|
| Cards | `rounded-2xl`, `p-3`, white (light) / gray-800 (dark) |
| Primary button | height 44px (`h-11`), `rounded-xl`, brand purple, white 14px semibold label |
| Chips | `rounded-full`, gray-100 fill, gray-200 border |
| Selected tiles | green-600 pill with check mark "Selected" |
| Tab bar | height 80, white (light) / `rgba(31,41,55,0.98)` (dark), label 11px, active `#6D00D9`, inactive `#6B7280` / `#9CA3AF` |
| Centre tab | Highlighted "Action" button (quick-action) |
| Border radius tokens | lg 0.5rem, md calc(0.5rem-2px), sm calc(0.5rem-4px) |
| Dark mode | Automatic; `useColorScheme` used in 106 files |

### 2.7 Brand-kit inconsistencies found

- **Three purples:** primary `#6D00D9`, logo/tint `#59397A`, splash `#6B46C1`. Only `#6D00D9` is used for active UI.
- **Theme tokens are barely used:** screens use raw `gray-*` classes (hundreds of uses); `background #FEF7DB`, `card`, `muted` tokens are hardly referenced.
- **Brand yellow `#F7D141` is defined but rare in the UI;** the logo's yellow does not appear in navigation or buttons.
- **`Colors.ts` comments are wrong** (`tintColorDark` says Amber, value is purple) and the file is separate from the Tailwind palette - two sources of truth.
- **No custom UI typeface:** only SpaceMono is registered; everything else is the device font.

## 3. Screen names (all screens, by area)

### Admin Home (10)

| # | Screen | Route file | Access |
|---|---|---|---|
| 1 | Admin Analytics | `app/(tabs)/admin-home/Analytics.tsx` | Admin |
| 2 | Admin Dashboard | `app/(tabs)/admin-home/Dashboard.tsx` | Admin |
| 3 | Admin New Phone Inventory | `app/(tabs)/admin-home/NewPhoneInventory.tsx` | Admin |
| 4 | Admin Old Phone Inventory | `app/(tabs)/admin-home/OldPhoneInventory.tsx` | Admin |
| 5 | Admin Tasks | `app/(tabs)/admin-home/Tasks.tsx` | Admin |
| 6 | Add Discount Request | `app/(tabs)/admin-home/discountRequest/AddDiscountRequest.tsx` | Admin |
| 7 | Discount Request Profile | `app/(tabs)/admin-home/discountRequest/DiscountRequestProfile.tsx` | Admin |
| 8 | Edit Discount Request | `app/(tabs)/admin-home/discountRequest/EditDiscountRequest.tsx` | Admin |
| 9 | Discount Requests List | `app/(tabs)/admin-home/discountRequest/index.tsx` | Admin |
| 10 | Admin Home | `app/(tabs)/admin-home/index.tsx` | Admin |

### CRM - Activities (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 11 | CRM Activities | `app/(tabs)/crm/activities/index.tsx` | Admin, Manager, Employee |

### CRM - Campaigns (3)

| # | Screen | Route file | Access |
|---|---|---|---|
| 12 | Add Campaign | `app/(tabs)/crm/campaigns/AddCampaign.tsx` | Admin, Manager, Employee |
| 13 | Campaign Profile | `app/(tabs)/crm/campaigns/CampaignProfile.tsx` | Admin, Manager, Employee |
| 14 | Campaigns List | `app/(tabs)/crm/campaigns/index.tsx` | Admin, Manager, Employee |

### CRM - Dashboard (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 15 | CRM Analysis | `app/(tabs)/crm/dashboard/analysis.tsx` | Admin, Manager, Employee |
| 16 | CRM Dashboard Filters | `app/(tabs)/crm/dashboard/filters.tsx` | Admin, Manager, Employee |
| 17 | CRM Dashboard | `app/(tabs)/crm/dashboard/index.tsx` | Admin, Manager, Employee |
| 18 | CRM Rules | `app/(tabs)/crm/dashboard/rules.tsx` | Admin, Manager, Employee |

### CRM - Follow-ups (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 19 | Follow-ups List | `app/(tabs)/crm/followups/index.tsx` | Admin, Manager, Employee |

### CRM - Leads (3)

| # | Screen | Route file | Access |
|---|---|---|---|
| 20 | Add Lead | `app/(tabs)/crm/leads/AddLead.tsx` | Admin, Manager, Employee |
| 21 | Lead Profile | `app/(tabs)/crm/leads/LeadProfile.tsx` | Admin, Manager, Employee |
| 22 | Leads List | `app/(tabs)/crm/leads/index.tsx` | Admin, Manager, Employee |

### CRM - Notifications (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 23 | CRM Notifications | `app/(tabs)/crm/notifications/index.tsx` | Admin, Manager, Employee |

### CRM - Templates (3)

| # | Screen | Route file | Access |
|---|---|---|---|
| 24 | Add Template | `app/(tabs)/crm/templates/AddTemplate.tsx` | Admin, Manager, Employee |
| 25 | Template Profile | `app/(tabs)/crm/templates/TemplateProfile.tsx` | Admin, Manager, Employee |
| 26 | Templates List | `app/(tabs)/crm/templates/index.tsx` | Admin, Manager, Employee |

### Customers (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 27 | Add Customer | `app/(tabs)/customers/AddCustomer.tsx` | Admin, Manager, Employee |
| 28 | Customer Profile | `app/(tabs)/customers/CustomerProfile.tsx` | Admin, Manager, Employee |
| 29 | Edit Customer | `app/(tabs)/customers/EditCustomer.tsx` | Admin, Manager, Employee |
| 30 | Customers List | `app/(tabs)/customers/index.tsx` | Admin, Manager, Employee |

### Employee Home (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 31 | Employee Home | `app/(tabs)/employee-home.tsx` | Employee |

### Store Manager Home (6)

| # | Screen | Route file | Access |
|---|---|---|---|
| 32 | Manager Analytics | `app/(tabs)/manager-home/Analytics.tsx` | Manager |
| 33 | Manager Dashboard | `app/(tabs)/manager-home/Dashboard.tsx` | Manager |
| 34 | Manager New Phone Inventory | `app/(tabs)/manager-home/NewPhoneInventory.tsx` | Manager |
| 35 | Manager Old Phone Inventory | `app/(tabs)/manager-home/OldPhoneInventory.tsx` | Manager |
| 36 | Manager Tasks | `app/(tabs)/manager-home/Tasks.tsx` | Manager |
| 37 | Store Manager Home | `app/(tabs)/manager-home/index.tsx` | Manager |

### New Phone Inventory (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 38 | Add New Phone | `app/(tabs)/newPhone/AddNewPhone.tsx` | Admin, Manager, Employee |
| 39 | Edit New Phone | `app/(tabs)/newPhone/EditNewPhone.tsx` | Admin, Manager, Employee |
| 40 | New Phone Profile | `app/(tabs)/newPhone/NewPhoneProfile.tsx` | Admin, Manager, Employee |
| 41 | New Phone List | `app/(tabs)/newPhone/index.tsx` | Admin, Manager, Employee |

### Old Phone / Trade-in (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 42 | Add Old Phone | `app/(tabs)/oldPhone/AddOldPhone.tsx` | Admin, Manager, Employee |
| 43 | Edit Old Phone | `app/(tabs)/oldPhone/EditOldPhone.tsx` | Admin, Manager, Employee |
| 44 | Old Phone Profile | `app/(tabs)/oldPhone/OldPhoneProfile.tsx` | Admin, Manager, Employee |
| 45 | Old Phone List | `app/(tabs)/oldPhone/index.tsx` | Admin, Manager, Employee |

### Purchase (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 46 | Purchase (Admin) | `app/(tabs)/purchase.tsx` | Admin |

### Quick Action (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 47 | Quick Action (Search & Actions) | `app/(tabs)/quick-action.tsx` | Admin, Manager, Employee |

### Sales Core (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 48 | Edit Sale | `app/(tabs)/sales/EditSale.tsx` | Admin, Manager, Employee |
| 49 | Sale Profile | `app/(tabs)/sales/SaleProfile.tsx` | Admin, Manager, Employee |
| 50 | Sales Analytics | `app/(tabs)/sales/analysis.tsx` | Admin, Manager, Employee |
| 51 | Active Sales List | `app/(tabs)/sales/index.tsx` | Admin, Manager, Employee |

### Sales - Activities (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 52 | Sales Activities | `app/(tabs)/sales/activities/index.tsx` | Admin, Manager, Employee |

### Sales - New Sale Wizard (5)

| # | Screen | Route file | Access |
|---|---|---|---|
| 53 | Customer Selection Step | `app/(tabs)/sales/add/CustomerSelectionStep.tsx` | Admin, Manager, Employee |
| 54 | Inventory Selection Step | `app/(tabs)/sales/add/InventorySelectionStep.tsx` | Admin, Manager, Employee |
| 55 | Payment Selection Step | `app/(tabs)/sales/add/PaymentSelectionStep.tsx` | Admin, Manager, Employee |
| 56 | Sale Success Step | `app/(tabs)/sales/add/SaleSuccessStep.tsx` | Admin, Manager, Employee |
| 57 | New Sale (Wizard Start) | `app/(tabs)/sales/add/index.tsx` | Admin, Manager, Employee |

### Sales - Campaigns (3)

| # | Screen | Route file | Access |
|---|---|---|---|
| 58 | Add Campaign | `app/(tabs)/sales/campaigns/AddCampaign.tsx` | Admin, Manager, Employee |
| 59 | Campaign Profile | `app/(tabs)/sales/campaigns/CampaignProfile.tsx` | Admin, Manager, Employee |
| 60 | Campaigns List | `app/(tabs)/sales/campaigns/index.tsx` | Admin, Manager, Employee |

### Sales - Customers (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 61 | Add Customer | `app/(tabs)/sales/customers/AddCustomer.tsx` | Admin, Manager, Employee |
| 62 | Customer Profile | `app/(tabs)/sales/customers/CustomerProfile.tsx` | Admin, Manager, Employee |
| 63 | Edit Customer | `app/(tabs)/sales/customers/EditCustomer.tsx` | Admin, Manager, Employee |
| 64 | Customers List | `app/(tabs)/sales/customers/index.tsx` | Admin, Manager, Employee |

### Sales - Discount Requests (4)

| # | Screen | Route file | Access |
|---|---|---|---|
| 65 | Add Discount Request | `app/(tabs)/sales/discountRequest/AddDiscountRequest.tsx` | Admin, Manager, Employee |
| 66 | Discount Request Profile | `app/(tabs)/sales/discountRequest/DiscountRequestProfile.tsx` | Admin, Manager, Employee |
| 67 | Edit Discount Request | `app/(tabs)/sales/discountRequest/EditDiscountRequest.tsx` | Admin, Manager, Employee |
| 68 | Discount Requests List | `app/(tabs)/sales/discountRequest/index.tsx` | Admin, Manager, Employee |

### Sales - Follow-ups (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 69 | Follow-ups List | `app/(tabs)/sales/followups/index.tsx` | Admin, Manager, Employee |

### Sales - Leads (3)

| # | Screen | Route file | Access |
|---|---|---|---|
| 70 | Add Lead | `app/(tabs)/sales/leads/AddLead.tsx` | Admin, Manager, Employee |
| 71 | Lead Profile | `app/(tabs)/sales/leads/LeadProfile.tsx` | Admin, Manager, Employee |
| 72 | Leads List | `app/(tabs)/sales/leads/index.tsx` | Admin, Manager, Employee |

### Sales - Notifications (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 73 | Sales Notifications | `app/(tabs)/sales/notifications/index.tsx` | Admin, Manager, Employee |

### Sales - Templates (3)

| # | Screen | Route file | Access |
|---|---|---|---|
| 74 | Add Template | `app/(tabs)/sales/templates/AddTemplate.tsx` | Admin, Manager, Employee |
| 75 | Template Profile | `app/(tabs)/sales/templates/TemplateProfile.tsx` | Admin, Manager, Employee |
| 76 | Templates List | `app/(tabs)/sales/templates/index.tsx` | Admin, Manager, Employee |

### Settings (12)

| # | Screen | Route file | Access |
|---|---|---|---|
| 77 | About TalkTime | `app/(tabs)/settings/about.tsx` | Admin, Manager, Employee |
| 78 | Action Center | `app/(tabs)/settings/action-center.tsx` | Admin, Manager, Employee |
| 79 | Edit Profile | `app/(tabs)/settings/edit-profile.tsx` | Admin, Manager, Employee |
| 80 | Download Center (Export Jobs) | `app/(tabs)/settings/export-jobs.tsx` | Admin, Manager, Employee |
| 81 | Help Center | `app/(tabs)/settings/help.tsx` | Admin, Manager, Employee |
| 82 | Settings Home | `app/(tabs)/settings/index.tsx` | Admin, Manager, Employee |
| 83 | Notification Settings | `app/(tabs)/settings/notifications.tsx` | Admin, Manager, Employee |
| 84 | Privacy Policy | `app/(tabs)/settings/privacy-policy.tsx` | Admin, Manager, Employee |
| 85 | Privacy Settings | `app/(tabs)/settings/privacy.tsx` | Admin, Manager, Employee |
| 86 | My Profile | `app/(tabs)/settings/profile.tsx` | Admin, Manager, Employee |
| 87 | Storage Settings | `app/(tabs)/settings/storage.tsx` | Admin, Manager, Employee |
| 88 | Terms & Conditions | `app/(tabs)/settings/terms.tsx` | Admin, Manager, Employee |

### Stores (6)

| # | Screen | Route file | Access |
|---|---|---|---|
| 89 | Add Store | `app/(tabs)/stores/AddStore.tsx` | Admin |
| 90 | Deactivated Stores | `app/(tabs)/stores/DeactivatedStores.tsx` | Admin |
| 91 | Edit Store Profile | `app/(tabs)/stores/EditStoreProfile.tsx` | Admin, Manager |
| 92 | Store Profile | `app/(tabs)/stores/StoreProfile.tsx` | Admin, Manager |
| 93 | Store Users | `app/(tabs)/stores/StoreUsers.tsx` | Admin, Manager |
| 94 | Stores List | `app/(tabs)/stores/index.tsx` | Admin, Manager |

### Users / Staff (5)

| # | Screen | Route file | Access |
|---|---|---|---|
| 95 | Add User | `app/(tabs)/users/AddUser.tsx` | Admin, Manager |
| 96 | Deactivated Users | `app/(tabs)/users/DeactivatedUsers.tsx` | Admin |
| 97 | Edit User Profile | `app/(tabs)/users/EditUserProfile.tsx` | Admin, Manager |
| 98 | User Profile | `app/(tabs)/users/UserProfile.tsx` | Admin, Manager |
| 99 | Users List | `app/(tabs)/users/index.tsx` | Admin, Manager |

### System (1)

| # | Screen | Route file | Access |
|---|---|---|---|
| 100 | Not Found (404) | `app/+not-found.tsx` | Public |

### Authentication (7)

| # | Screen | Route file | Access |
|---|---|---|---|
| 101 | Forgot Password | `app/auth/forgot-password.tsx` | Public |
| 102 | Login | `app/auth/login.tsx` | Public |
| 103 | Reset Password | `app/auth/reset-new-password.tsx` | Public |
| 104 | Signup Success | `app/auth/signup-success.tsx` | Public |
| 105 | Signup | `app/auth/signup.tsx` | Public |
| 106 | Verify Forgot-Password OTP | `app/auth/verify-forgot-password-otp.tsx` | Public |
| 107 | Verify Signup OTP | `app/auth/verify-signup-otp.tsx` | Public |

## 4. Role-wise screens

### 4.1 Bottom-tab navigation per role

| Role | Visible tabs (left to right) |
|---|---|
| ADMIN | Home (admin-home) - Sales - Purchase (opens Old Phone) - Action - Stores - CRM - Settings |
| STORE_MANAGER | Home (manager-home) - Sales - Purchase (opens Old Phone) - Action - Stores - CRM - Settings |
| EMPLOYEE | Home (employee-home) - New - Old - Action - Sales - CRM - Settings (no Stores, no Purchase) |

Hidden tabs reached by buttons/links: Customers and Users (no tab for any role); New/Old Phone for Admin and Manager are opened from Home and Purchase.

### 4.2 Access summary

| Group | Screens | Who |
|---|---|---|
| Public / system | 8 | Everyone (auth flow + 404) |
| Shared operational screens | 70 | Admin, Manager, Employee |
| Stores & Users management | 8 | Admin, Manager (manager limited to own store) |
| Admin-only | 14 | Admin |
| Manager-only | 6 | Store Manager |
| Employee-only | 1 | Employee |

### 4.3 ADMIN - 92 screens

Exclusive to this role: 14. Shared with other roles: 78.

**Admin Home** (10): Admin Analytics *(exclusive)*, Admin Dashboard *(exclusive)*, Admin New Phone Inventory *(exclusive)*, Admin Old Phone Inventory *(exclusive)*, Admin Tasks *(exclusive)*, Add Discount Request *(exclusive)*, Discount Request Profile *(exclusive)*, Edit Discount Request *(exclusive)*, Discount Requests List *(exclusive)*, Admin Home *(exclusive)*

**CRM - Activities** (1): CRM Activities

**CRM - Campaigns** (3): Add Campaign, Campaign Profile, Campaigns List

**CRM - Dashboard** (4): CRM Analysis, CRM Dashboard Filters, CRM Dashboard, CRM Rules

**CRM - Follow-ups** (1): Follow-ups List

**CRM - Leads** (3): Add Lead, Lead Profile, Leads List

**CRM - Notifications** (1): CRM Notifications

**CRM - Templates** (3): Add Template, Template Profile, Templates List

**Customers** (4): Add Customer, Customer Profile, Edit Customer, Customers List

**New Phone Inventory** (4): Add New Phone, Edit New Phone, New Phone Profile, New Phone List

**Old Phone / Trade-in** (4): Add Old Phone, Edit Old Phone, Old Phone Profile, Old Phone List

**Purchase** (1): Purchase (Admin) *(exclusive)*

**Quick Action** (1): Quick Action (Search & Actions)

**Sales Core** (4): Edit Sale, Sale Profile, Sales Analytics, Active Sales List

**Sales - Activities** (1): Sales Activities

**Sales - New Sale Wizard** (5): Customer Selection Step, Inventory Selection Step, Payment Selection Step, Sale Success Step, New Sale (Wizard Start)

**Sales - Campaigns** (3): Add Campaign, Campaign Profile, Campaigns List

**Sales - Customers** (4): Add Customer, Customer Profile, Edit Customer, Customers List

**Sales - Discount Requests** (4): Add Discount Request, Discount Request Profile, Edit Discount Request, Discount Requests List

**Sales - Follow-ups** (1): Follow-ups List

**Sales - Leads** (3): Add Lead, Lead Profile, Leads List

**Sales - Notifications** (1): Sales Notifications

**Sales - Templates** (3): Add Template, Template Profile, Templates List

**Settings** (12): About TalkTime, Action Center, Edit Profile, Download Center (Export Jobs), Help Center, Settings Home, Notification Settings, Privacy Policy, Privacy Settings, My Profile, Storage Settings, Terms & Conditions

**Stores** (6): Add Store *(exclusive)*, Deactivated Stores *(exclusive)*, Edit Store Profile, Store Profile, Store Users, Stores List

**Users / Staff** (5): Add User, Deactivated Users *(exclusive)*, Edit User Profile, User Profile, Users List

### 4.4 STORE_MANAGER - 84 screens

Exclusive to this role: 6. Shared with other roles: 78.

**CRM - Activities** (1): CRM Activities

**CRM - Campaigns** (3): Add Campaign, Campaign Profile, Campaigns List

**CRM - Dashboard** (4): CRM Analysis, CRM Dashboard Filters, CRM Dashboard, CRM Rules

**CRM - Follow-ups** (1): Follow-ups List

**CRM - Leads** (3): Add Lead, Lead Profile, Leads List

**CRM - Notifications** (1): CRM Notifications

**CRM - Templates** (3): Add Template, Template Profile, Templates List

**Customers** (4): Add Customer, Customer Profile, Edit Customer, Customers List

**Store Manager Home** (6): Manager Analytics *(exclusive)*, Manager Dashboard *(exclusive)*, Manager New Phone Inventory *(exclusive)*, Manager Old Phone Inventory *(exclusive)*, Manager Tasks *(exclusive)*, Store Manager Home *(exclusive)*

**New Phone Inventory** (4): Add New Phone, Edit New Phone, New Phone Profile, New Phone List

**Old Phone / Trade-in** (4): Add Old Phone, Edit Old Phone, Old Phone Profile, Old Phone List

**Quick Action** (1): Quick Action (Search & Actions)

**Sales Core** (4): Edit Sale, Sale Profile, Sales Analytics, Active Sales List

**Sales - Activities** (1): Sales Activities

**Sales - New Sale Wizard** (5): Customer Selection Step, Inventory Selection Step, Payment Selection Step, Sale Success Step, New Sale (Wizard Start)

**Sales - Campaigns** (3): Add Campaign, Campaign Profile, Campaigns List

**Sales - Customers** (4): Add Customer, Customer Profile, Edit Customer, Customers List

**Sales - Discount Requests** (4): Add Discount Request, Discount Request Profile, Edit Discount Request, Discount Requests List

**Sales - Follow-ups** (1): Follow-ups List

**Sales - Leads** (3): Add Lead, Lead Profile, Leads List

**Sales - Notifications** (1): Sales Notifications

**Sales - Templates** (3): Add Template, Template Profile, Templates List

**Settings** (12): About TalkTime, Action Center, Edit Profile, Download Center (Export Jobs), Help Center, Settings Home, Notification Settings, Privacy Policy, Privacy Settings, My Profile, Storage Settings, Terms & Conditions

**Stores** (4): Edit Store Profile, Store Profile, Store Users, Stores List

**Users / Staff** (4): Add User, Edit User Profile, User Profile, Users List

### 4.5 EMPLOYEE - 71 screens

Exclusive to this role: 1. Shared with other roles: 70.

**CRM - Activities** (1): CRM Activities

**CRM - Campaigns** (3): Add Campaign, Campaign Profile, Campaigns List

**CRM - Dashboard** (4): CRM Analysis, CRM Dashboard Filters, CRM Dashboard, CRM Rules

**CRM - Follow-ups** (1): Follow-ups List

**CRM - Leads** (3): Add Lead, Lead Profile, Leads List

**CRM - Notifications** (1): CRM Notifications

**CRM - Templates** (3): Add Template, Template Profile, Templates List

**Customers** (4): Add Customer, Customer Profile, Edit Customer, Customers List

**Employee Home** (1): Employee Home *(exclusive)*

**New Phone Inventory** (4): Add New Phone, Edit New Phone, New Phone Profile, New Phone List

**Old Phone / Trade-in** (4): Add Old Phone, Edit Old Phone, Old Phone Profile, Old Phone List

**Quick Action** (1): Quick Action (Search & Actions)

**Sales Core** (4): Edit Sale, Sale Profile, Sales Analytics, Active Sales List

**Sales - Activities** (1): Sales Activities

**Sales - New Sale Wizard** (5): Customer Selection Step, Inventory Selection Step, Payment Selection Step, Sale Success Step, New Sale (Wizard Start)

**Sales - Campaigns** (3): Add Campaign, Campaign Profile, Campaigns List

**Sales - Customers** (4): Add Customer, Customer Profile, Edit Customer, Customers List

**Sales - Discount Requests** (4): Add Discount Request, Discount Request Profile, Edit Discount Request, Discount Requests List

**Sales - Follow-ups** (1): Follow-ups List

**Sales - Leads** (3): Add Lead, Lead Profile, Leads List

**Sales - Notifications** (1): Sales Notifications

**Sales - Templates** (3): Add Template, Template Profile, Templates List

**Settings** (12): About TalkTime, Action Center, Edit Profile, Download Center (Export Jobs), Help Center, Settings Home, Notification Settings, Privacy Policy, Privacy Settings, My Profile, Storage Settings, Terms & Conditions

### 4.6 Role differences inside shared screens

| Screen | Admin | Manager | Employee |
|---|---|---|---|
| CRM Dashboard | All stores, employee drill-down, 'Rules' shortcut | Own store only, 'Rules' shortcut | 'My CRM' only, fixed to own activity |
| CRM Rules | Edit GLOBAL rules | Edit STORE rules | Read-only |
| Lead Profile | Can reassign owner | Can reassign owner | No reassign; cannot move stage backward |
| Discount Request Profile | Approve / Modify / Reject | Approve / Modify / Reject | View only (own requests) |
| Sales Customers list | Extra admin actions (delete/export) | Standard | Standard |
| Stores list | Add / open any store | Opens own store only | Not reachable (redirect) |
| Store Profile / Edit / Users | Any store | Pinned to own store | Not reachable |
| Users list / Add / Edit | All users, add any role | Own-store staff | Add disabled; profile view via links only |
| Quick Action tiles | 7 actions + Add User + Add Store | 7 actions | 7 actions |
| Quick Action search | Includes Stores category | No Stores category | No Stores category |
| Action Center (Settings) | Admin task view | Store task view | Own tasks |
| Purchase | Full screen | Tab opens Old Phone list | No tab (redirected to Sales) |

### 4.7 Findings from the screen audit

- `customers/` and `users/` have no route-level guard for EMPLOYEE; they are simply not linked. Backend authorization is the real protection - verify it for every endpoint these screens call.
- `stores/index` redirects EMPLOYEE, but `AddStore` and `DeactivatedStores` rely on the list screen hiding their entry button rather than their own guard.
- `purchase.tsx` is Admin-only content, yet the Purchase tab for both Admin and Manager points to `oldPhone`, so `purchase.tsx` is effectively unreachable from the tab bar.
- `modal.tsx` and `modal/add_action.tsx` are placeholders and can be deleted.
- Sales Analytics (`sales/analysis`) is visible in navigation to every role; backend restricts the data to Admin and Store Manager.
