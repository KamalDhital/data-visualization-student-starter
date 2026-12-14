# AI & Technology Trends Explorer

The **AI & Technology Trends Explorer** is an interactive dashboard for exploring patterns in AI adoption across countries and industries. It brings geographic, time-based, industry, and workforce perspectives together in one place, helping readers move from a broad overview to more focused questions about the data.

Designed for technology analysts, students, and curious readers, the project supports exploration and comparison rather than presenting a single prescribed conclusion. It uses the bundled Global AI Tool Adoption data to show how adoption and related workforce indicators vary across the available records. These comparisons are descriptive and do not establish cause and effect.

## Motivation

AI adoption is discussed across many industries and countries, but its patterns can be difficult to understand from isolated figures. This project was motivated by the need for a way to explore those patterns together: how adoption varies by place and industry, how it changes over time, and how it appears alongside investment, productivity, and workforce indicators. By linking these perspectives in one dashboard, the explorer helps readers ask more focused questions while keeping the limits of the available data in view.

## Live Project

**Hosted visualization:** https://kamaldhital.github.io/data-visualization-student-starter/?example=final-project

**Demo Presentation:** [Watch the demo video Presentation](https://youtu.be/KVC-IUfZ6Uo)

## Starting with four ideas

The project began with a broad exploration of healthcare costs, social media bots, AI and technology trends, and transportation safety. Each topic offered a different way to use interaction: comparing healthcare spending, exploring social networks, following technology trends, or investigating locations on a map.

I chose AI and technology trends because it brought several dimensions together. A reader could ask how adoption changes over time, how industries compare, and whether geographic patterns differ. My first sketch already combined a timeline, a map, and comparison charts, although the questions and data were still taking shape.

## Choosing the data and building the dashboard

The first concept covered AI research, investment, adoption, and workforce effects. Combining separate datasets would require compatible years, countries, industry categories, and definitions, so I narrowed the working scope around a coherent adoption dataset.

The project uses the Global AI Tool Adoption dataset, identified in the project notes as coming from Kaggle. The bundled files include company-level adoption records and country and industry summaries, stored in [`public/data/global_ai_tool_adoption/`](../../../public/data/global_ai_tool_adoption/). These records support comparisons by year, geography, and industry, along with workforce indicators. They should not automatically be treated as representative of every company or country, and the dashboard does not establish causation.

I built the application with React, TypeScript, D3, and Vite. Shared filters and coordinated views allow readers to move from an overview to a focused selection. The [revised project exploration](../../../docs/FINAL_PROJECT_EXPLORATION_REVISED.md) describes the task analysis, source ideas, and proposed validation plan.

## Prototype Creation & Building First Dashboard

The revised prototype design brought the overview, filters, map, timeline, industry comparisons, and workforce indicators into a single dashboard. Its proposed user journey started with a broad overview and moved through a region and country to comparisons and trends. These images show the design vision that guided development.

<img src="../../../docs/images/AI_Tech_Trends_Wireframe.png" alt="Revised dashboard design with filters, map, timeline, and comparison views" width="700">

*The revised dashboard design brings the planned views together.*

<img src="../../../docs/images/AI_Tech_Trends_User_Journey.png" alt="Proposed user journey from an overview through country selection to insights" width="500">

*The proposed journey moves from an overview to a focused investigation.*

The [Week 6 prototype](https://kamaldhital.github.io/data-visualization-student-starter/?example=week-6) turned that direction into a working dashboard using the Global AI Tool Adoption dataset. It brought together company-level records and country and industry summaries to test filters, aggregation, geographic comparisons, and changes over time. The prototype included summary cards; year, industry, and region filters; country and industry views; a timeline; workforce indicators; and an early forecast panel.

Working with the data also helped define the project's scope. The dataset supported the core adoption workflow, while research and investment relationship views remained ideas for future work.

## Refining the interactions

The dashboard continued through [Week 8](../week-08/), [Week 11](../week-11/), [Week 13](../week-13/), and the [draft](../Daraft%20version-Final/). Across these iterations, the emphasis moved toward making the views work together and making comparisons easier to inspect.

In the final version, shared filters set the year, industry, and region context. Selecting a country on the map narrows the linked timeline, industry, workforce, and forecast views. Ranked horizontal bars make industry values easier to compare by length; the workforce chart uses a zero baseline to distinguish positive and negative net values. Hover details and brushing help readers focus on particular rows while retaining the surrounding context.

Geography and forecasting also required choices. The map uses world geographic features and country coordinates associated with the bundled data, so its coverage depends on the countries represented and mapped in the project. The next-quarter forecast extends the average quarterly change and is bounded between 0% and 100%; it is an exploratory signal, not a validated prediction.

## The final dashboard

The resulting explorer combines KPI cards, shared filters, an interactive map, a timeline, industry adoption and employment comparisons, and a forecast panel. A typical visit might start with the overall view, narrow the data using the filters, select a country, and then inspect the coordinated charts. Together, the views help readers follow a question from a broad overview to a focused comparison.

Comparisons depend on the available records and the active filters.

## Running the project

Install [Node.js and npm](https://nodejs.org/) and [Git](https://git-scm.com/), then clone the repository and start the development server:

```bash
git clone https://github.com/KamalDhital/data-visualization-student-starter.git
cd data-visualization-student-starter
npm install
npm run dev
```

Open the URL printed by Vite and select **Final Project**. Run `npm run build` to create a production build. You can also download the repository as a ZIP from its [GitHub page](https://github.com/KamalDhital/data-visualization-student-starter), extract it, and run the same npm commands from the extracted folder.

## Lesson learned

This project taught me that an effective visualization begins with a clear question and data that can support it. The original vision covered many aspects of AI, but focusing on a coherent adoption dataset made the comparisons more meaningful and the dashboard more manageable to build.

I also learned that connecting views is only useful when readers can understand the metrics and follow how their selections affect the results. Clear labels, appropriate comparisons, and context about data limitations are as important as interactive features. The work highlighted the value of checking calculations and geographic matches and testing the dashboard with users to discover where the design needs improvement.
