import { test, expect } from "@playwright/test";

const journeys = [
  {
    title: "rural farmer",
    age: "32",
    state: "Maharashtra",
    gender: "male",
    residence: "rural",
    occupation: "farmer",
    income: "90000",
    employment: "self_employed",
    bpl: "yes",
    farmer: "yes",
    landholding: "1.5",
    education: "secondary",
    student: "no",
    disability: "no",
    target: "PM-KISAN",
    other: "Old Age Pension",
    schemeId: "pm-kisan",
  },
  {
    title: "college student",
    age: "20",
    state: "Karnataka",
    gender: "female",
    residence: "urban",
    occupation: "student",
    income: "150000",
    employment: "not_seeking",
    bpl: "no",
    farmer: "no",
    education: "undergraduate",
    student: "yes",
    disability: "no",
    target: "PM-USP",
    other: "Old Age Pension",
    schemeId: "csss",
  },
  {
    title: "senior citizen",
    age: "67",
    state: "West Bengal",
    gender: "female",
    residence: "rural",
    occupation: "retired",
    income: "75000",
    employment: "retired",
    bpl: "yes",
    farmer: "no",
    education: "primary",
    student: "no",
    disability: "no",
    target: "Old Age Pension",
    other: "PM-KISAN",
    schemeId: "ignoaps",
  },
];

for (const journey of journeys) {
  test(
    journey.title + " receives distinct results with explanations",
    async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("pageerror", (err) => consoleErrors.push(err.message));

      await page.goto("/");
      await expect(
        page.getByRole("heading", {
          name: "Government benefits are closer than you think.",
        })
      ).toBeVisible();
      await page
        .getByRole("link", { name: "Find Schemes For Me" })
        .first()
        .click();

      await page.getByLabel("Age in years").fill("121");
      await page.getByRole("button", { name: "Next" }).click();
      await expect(
        page.getByRole("heading", { name: "Personal details" })
      ).toBeVisible();

      await page.getByLabel("Age in years").fill(journey.age);
      await page.getByLabel("Gender").selectOption(journey.gender);
      await page
        .getByLabel("State or union territory")
        .selectOption(journey.state);
      await page.getByLabel("Residence").selectOption(journey.residence);
      await page.getByLabel("Occupation").selectOption(journey.occupation);
      await page.getByRole("button", { name: "Next" }).click();

      await page
        .getByLabel("Annual household income (INR)")
        .fill(journey.income);
      await page
        .getByLabel("Employment status")
        .selectOption(journey.employment);
      await page
        .getByLabel("Below Poverty Line (BPL) status")
        .selectOption(journey.bpl);
      await page.getByLabel("Are you a farmer?").selectOption(journey.farmer);
      const land = page.getByLabel("Landholding (hectares)");
      if (journey.landholding) await land.fill(journey.landholding);
      else await expect(land).toHaveCount(0);
      await page.getByRole("button", { name: "Next" }).click();

      await page
        .getByLabel("Highest education level")
        .selectOption(journey.education);
      await page
        .getByLabel("Are you currently a student?")
        .selectOption(journey.student);
      await page.getByRole("button", { name: "Next" }).click();

      await page
        .getByLabel("Do you have a disability?")
        .selectOption(journey.disability);
      await page.getByRole("button", { name: "Next" }).click();
      await expect(
        page.getByRole("heading", { name: "Review your answers" })
      ).toBeVisible();

      await page.getByRole("button", { name: "Previous" }).click();
      await expect(
        page.getByLabel("Do you have a disability?")
      ).toHaveValue("no");
      await page.getByRole("button", { name: "Next" }).click();

      const response = page.waitForResponse(
        (res) =>
          res.url().endsWith("/service/eligibility/check") &&
          res.request().method() === "POST"
      );
      await page.getByRole("button", { name: "See My Results" }).click();
      expect((await response).ok()).toBeTruthy();
      await expect(
        page.getByRole("heading", { name: "Your scheme matches" })
      ).toBeVisible();

      const search = page.getByRole("textbox", { name: "Search results" });
      await search.fill(journey.other);
      await expect(
        page
          .getByRole("article")
          .filter({
            has: page.getByRole("heading", {
              name: new RegExp(journey.other, "i"),
            }),
          })
      ).toContainText("Not Eligible Based on Provided Information");

      await search.fill(journey.target);
      await page.getByLabel("Eligibility status").selectOption("likely");
      const card = page
        .getByRole("article")
        .filter({
          has: page.getByRole("heading", {
            name: new RegExp(journey.target, "i"),
          }),
        });
      await expect(card).toContainText("Likely Eligible");
      await card.getByText("Why this status?").click();
      await expect(card.getByText("Met.", { exact: true }).first()).toBeVisible();
      await card.getByRole("link", { name: "Scheme details" }).click();

      await expect(page).toHaveURL(
        new RegExp("/schemes/" + journey.schemeId + "$")
      );
      await expect(
        page.getByRole("heading", { name: "Illustrative eligibility criteria" })
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Visit official reference" })
      ).toBeVisible();
      expect(consoleErrors).toEqual([]);
    }
  );
}

test("explorer search, state filtering, pagination, 404, and mobile/tablet layouts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page
    .getByLabel("Mobile navigation")
    .getByRole("link", { name: "Explore All Schemes" })
    .click();

  await expect(page.getByText(/\d+ schemes found/)).toBeVisible();
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page.getByText(/Page 2 of \d+/)).toBeVisible();

  await page.getByRole("searchbox", { name: "Search schemes" }).fill("post matric");
  await page.getByLabel("Category").selectOption("education");
  await page.getByLabel("State or union territory").selectOption("Maharashtra");
  await page.getByRole("button", { name: "Apply filters" }).click();

  await expect(
    page.getByRole("heading", {
      name: "Maharashtra Government of India Post-Matric Scholarship",
    })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Karnataka Post-Matric Scholarship" })
  ).toHaveCount(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(390);

  await page
    .getByRole("searchbox", { name: "Search schemes" })
    .fill("qwerty no record");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(
    page.getByRole("heading", { name: "No schemes match these filters" })
  ).toBeVisible();

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/schemes/does-not-exist-999");
  await expect(
    page.getByRole("heading", { name: "Scheme or page not found" })
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(768);
});

test("language selector switches to Hindi and Telugu and persists across reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Language: English/i }).click();
  await page.getByRole("option", { name: /हिन्दी/ }).click();

  await expect(
    page.getByRole("heading", {
      name: "सरकारी लाभ आपकी सोच से अधिक करीब हैं।",
    })
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "सरकारी लाभ आपकी सोच से अधिक करीब हैं।",
    })
  ).toBeVisible();

  await page.getByRole("button", { name: /हिन्दी/ }).click();
  await page.getByRole("option", { name: /తెలుగు/ }).click();
  await expect(
    page.getByRole("heading", {
      name: "ప్రభుత్వ ప్రయోజనాలు మీకు మరింత చేరువలో ఉన్నాయి.",
    })
  ).toBeVisible();
});

test("AI assistant extracts Hinglish profile, asks follow-ups, and runs real eligibility check", async ({
  page,
}) => {
  await page.goto("/assistant");
  await expect(
    page.getByRole("heading", { name: "Schemely AI Voice Assistant" })
  ).toBeVisible();

  const input = page.getByLabel(/Your message/i);
  await input.fill(
    "Namaste, mera naam Ram hai. Meri umar 45 saal hai. Main ek kisan hoon. Mere parivaar ki aay kam hai."
  );
  await page.getByRole("button", { name: "Send to Assistant" }).click();

  const profilePanel = page.locator("aside");
  await expect(profilePanel.getByText("45", { exact: true })).toBeVisible();
  await expect(profilePanel.getByText("Farmer", { exact: true })).toBeVisible();

  await input.fill("Maharashtra, annual income 90000, landholding 1.5 hectares");
  await page.getByRole("button", { name: "Send to Assistant" }).click();
  await expect(profilePanel.getByText("Maharashtra", { exact: true })).toBeVisible();

  await page
    .getByRole("button", { name: "Confirm & Find My Schemes" })
    .click();
  const card = page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: /PM-KISAN/i }) });
  await expect(card).toContainText("Likely Eligible");
  await card.getByText("Why this status?").click();
  await expect(card.getByText("Met.", { exact: true }).first()).toBeVisible();
});
