# VYBE screen map

Each entry maps the supplied design inventory to a running application URL. Sign in before opening member screens. Dynamic IDs come from an actual match or profile. Billing status requires the current member’s order query parameter. The feedback gallery shows example states without mutating data. The app also includes /notifications, /settings/saved and /admin.

## The brand

| Design               | App path                                    |
| -------------------- | ------------------------------------------- |
| Meet the crew        | [/crew](http://localhost:3000/crew)         |
| Landing page         | [/home](http://localhost:3000/home)         |
| About                | [/about](http://localhost:3000/about)       |
| How it works         | [/how](http://localhost:3000/how)           |
| Features             | [/features](http://localhost:3000/features) |
| VYBE Pro             | [/pricing](http://localhost:3000/pricing)   |
| Contact              | [/contact](http://localhost:3000/contact)   |
| Privacy policy       | [/policy](http://localhost:3000/policy)     |
| Terms and conditions | [/terms](http://localhost:3000/terms)       |

## Access

| Design             | App path                                                  |
| ------------------ | --------------------------------------------------------- |
| Welcome            | [/welcome](http://localhost:3000/welcome)                 |
| Login              | [/login](http://localhost:3000/login)                     |
| Signup             | [/register](http://localhost:3000/register)               |
| Email verification | [/verify](http://localhost:3000/verify)                   |
| Forgot password    | [/forgot-password](http://localhost:3000/forgot-password) |
| Recovery code      | [/recovery](http://localhost:3000/recovery)               |
| Reset password     | [/reset-password](http://localhost:3000/reset-password)   |
| Password saved     | [/password-saved](http://localhost:3000/password-saved)   |

## Profile setup

| Design                | App path                                                                |
| --------------------- | ----------------------------------------------------------------------- |
| Name and birthday     | [/onboarding/basics](http://localhost:3000/onboarding/basics)           |
| Gender                | [/onboarding/gender](http://localhost:3000/onboarding/gender)           |
| Dating preferences    | [/onboarding/preferences](http://localhost:3000/onboarding/preferences) |
| Upload                | [/onboarding/upload](http://localhost:3000/onboarding/upload)           |
| Bio                   | [/onboarding/bio](http://localhost:3000/onboarding/bio)                 |
| Interests             | [/onboarding/interests](http://localhost:3000/onboarding/interests)     |
| Profession            | [/onboarding/profession](http://localhost:3000/onboarding/profession)   |
| Location              | [/onboarding/location](http://localhost:3000/onboarding/location)       |
| Discovery preferences | [/onboarding/range](http://localhost:3000/onboarding/range)             |
| Setup complete        | [/onboarding/ready](http://localhost:3000/onboarding/ready)             |

## Meet people

| Design            | App path                                        |
| ----------------- | ----------------------------------------------- |
| Discover          | [/discover](http://localhost:3000/discover)     |
| Explore           | [/explore](http://localhost:3000/explore)       |
| Filters           | [/filters](http://localhost:3000/filters)       |
| Received likes    | [/likes](http://localhost:3000/likes)           |
| Likes sent        | [/likes/sent](http://localhost:3000/likes/sent) |
| Matches           | [/matches](http://localhost:3000/matches)       |
| Match celebration | `/matches/[id]`                                 |
| Conversation list | [/messages](http://localhost:3000/messages)     |
| Chat              | `/messages/[id]`                                |

## Profile and settings

| Design                | App path                                                                |
| --------------------- | ----------------------------------------------------------------------- |
| Profile               | [/profile](http://localhost:3000/profile)                               |
| Edit                  | [/profile/edit](http://localhost:3000/profile/edit)                     |
| Photos                | [/profile/photos](http://localhost:3000/profile/photos)                 |
| Edit interests        | [/profile/edit-interests](http://localhost:3000/profile/edit-interests) |
| Settings              | [/settings](http://localhost:3000/settings)                             |
| Account               | [/settings/account](http://localhost:3000/settings/account)             |
| Preferences           | [/settings/prefs](http://localhost:3000/settings/prefs)                 |
| Privacy               | [/settings/privacy](http://localhost:3000/settings/privacy)             |
| Notifications         | [/settings/alerts](http://localhost:3000/settings/alerts)               |
| Security              | [/settings/security](http://localhost:3000/settings/security)           |
| Blocked               | [/settings/blocked](http://localhost:3000/settings/blocked)             |
| Report                | `/report/[id]`                                                          |
| Reported              | `/reported/[id]`                                                        |
| Help                  | [/settings/help](http://localhost:3000/settings/help)                   |
| Logout                | [/settings/logout](http://localhost:3000/settings/logout)               |
| Delete account        | [/settings/delete](http://localhost:3000/settings/delete)               |
| Deletion confirmation | [/deleted](http://localhost:3000/deleted)                               |

## VYBE Pro

| Design             | App path                                                                            |
| ------------------ | ----------------------------------------------------------------------------------- |
| Plans              | [/subscription/plans](http://localhost:3000/subscription/plans)                     |
| Checkout           | [/subscription/checkout](http://localhost:3000/subscription/checkout)               |
| Payment processing | [/subscription/paying](http://localhost:3000/subscription/paying)                   |
| Payment success    | [/subscription/payment-success](http://localhost:3000/subscription/payment-success) |
| Payment failed     | [/subscription/payment-failed](http://localhost:3000/subscription/payment-failed)   |
| Membership         | [/subscription](http://localhost:3000/subscription)                                 |
| Billing history    | [/subscription/history](http://localhost:3000/subscription/history)                 |

## Feedback and recovery

| Design         | App path                                                        |
| -------------- | --------------------------------------------------------------- |
| States         | [/states](http://localhost:3000/states)                         |
| No matches     | [/states/no-matches](http://localhost:3000/states/no-matches)   |
| No messages    | [/states/no-messages](http://localhost:3000/states/no-messages) |
| No results     | [/states/empty](http://localhost:3000/states/empty)             |
| Loading        | [/states/loading](http://localhost:3000/states/loading)         |
| Saved          | [/states/saved](http://localhost:3000/states/saved)             |
| Error          | [/states/error](http://localhost:3000/states/error)             |
| Page not found | [/states/404](http://localhost:3000/states/404)                 |
