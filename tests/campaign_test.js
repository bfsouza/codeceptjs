Feature('Workshop campaign')

Before(({ campaignPage }) => {
  campaignPage.open('winter')
})

Scenario('Registration works without analytics consent @smoke @REQ-CAMP-001', async ({ campaignPage }) => {
  campaignPage.reserveSeat('visitor@example.test')
  campaignPage.expectConfirmation()
  await campaignPage.expectAnalytics([])
})

Scenario('Opt-in records one attributed conversion without email @smoke @REQ-CAMP-001', async ({ campaignPage }) => {
  campaignPage.reserveSeat('visitor@example.test', { consent: true })
  campaignPage.expectConfirmation()
  await campaignPage.expectAnalytics([{ event: 'workshop_signup', campaign: 'winter' }])
})

Scenario('Invalid email blocks registration and conversion @smoke @REQ-CAMP-002', async ({ campaignPage }) => {
  campaignPage.reserveSeat('invalid', { consent: true })
  campaignPage.expectInvalidEmail()
  await campaignPage.expectAnalytics([])
})

Scenario('Mobile layout keeps the CTA inside the viewport @REQ-CAMP-003', ({ campaignPage }) => {
  campaignPage.expectMobileLayout(375, 812)
})

Scenario('Landing page passes automated accessibility checks @REQ-CAMP-004', ({ campaignPage }) => {
  campaignPage.expectAccessible()
})
