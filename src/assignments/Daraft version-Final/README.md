# AI & Technology Trends Explorer

## Introduction and goal

AI adoption is changing across industries and countries, but the information needed to understand it is often spread across separate datasets and reports. I created the **AI & Technology Trends Explorer** to bring several perspectives together in one interactive dashboard. Its goal is to help a technology analyst, student, or other curious reader move from a broad overview to questions about a particular year, region, country, or industry.

The project asks questions such as: Which industries have higher AI adoption? How does adoption vary geographically? How do adoption and workforce indicators change under different filters? The aim is to support exploration and comparison, not to establish that one trend causes another.

## Live Project

[Watch the video walkthrough](https://youtu.be/KVC-IUfZ6Uo)

**Hosted visualization:** [Link coming soon]

## From idea to prototype

### Choosing a direction

My first exploration considered healthcare costs, social media bots, AI and technology trends, and transportation safety. I chose AI trends because the topic supported several complementary kinds of analysis: change over time, geographic differences, industry comparisons, and quantitative indicators. The initial sketch combined a timeline, map, and comparison charts in a single dashboard.

### Choosing the data and building the dashboard

The first idea covered AI research, investment, adoption, and workforce effects. Combining separate datasets would require compatible years, countries, industry categories, and definitions, so I narrowed the working scope around a coherent adoption dataset.

The working data is the Global AI Tool Adoption dataset, identified in the project notes as coming from Kaggle. The bundled files include company-level adoption records and country and industry summaries, stored in [`public/data/global_ai_tool_adoption/`](../../../public/data/global_ai_tool_adoption/). These records support comparisons by year, geography, and industry, along with workforce indicators. They should not automatically be treated as representative of every company or country, and the dashboard does not establish causation.

The application uses React, TypeScript, D3, and Vite. Shared filters and coordinated views allow readers to move from an overview to a focused selection. The [revised project exploration](../../../docs/FINAL_PROJECT_EXPLORATION_REVISED.md) describes the task analysis, source ideas, and proposed validation plan.

### Building and refining the dashboard

The Week 6 prototype was the first working version. It used the bundled Global AI Tool Adoption data to test whether company records and country and industry summaries could support filters, aggregation, geographic comparison, and temporal analysis. It included summary cards, year/industry/region filters, country and industry views, a timeline, workforce indicators, and an early forecasting panel.

The prototype showed that the dataset could support the central workflow, while the revised project notes identified stronger linked interactions, clearer tooltips, and better explanation of data limitations as areas for improvement. Later iterations developed the dashboard around those priorities: country selection coordinates the other views, the timeline offers more detailed exploration, and the bar charts support hover highlighting, tooltips, and brushing. The original relationship scatterplot and some broader research-focused ideas remain future possibilities rather than completed features. The project notes propose task-based user testing, but do not document a completed formal usability study.

## Challenges and key decisions

- **Turning a broad topic into a useful task.** AI research, investment, adoption, and workforce effects could each be a separate project. I focused the implementation on the available adoption dataset and questions the included fields can support.
- **Coordinating different views.** Shared year, industry, and region filters provide a consistent starting point. Selecting a country narrows the linked timeline, industry, workforce, and forecast views; reset returns the dashboard to its default state.
- **Making comparisons readable.** Ranked horizontal bars encode industry values by length, while the workforce chart uses a zero baseline to distinguish positive and negative net values. Hovering and brushing fade other rows so users can focus on a subset, and tooltips provide values on demand.
- **Handling geographic data.** The map converts a world TopoJSON dataset into geographic features and uses country coordinates for markers associated with the bundled data. Geographic coverage is therefore limited to countries represented and mapped in the project.
- **Keeping the forecast interpretable.** The next-quarter value is a simple continuation of the average quarterly change, bounded between 0% and 100%. It is an exploratory signal, not a validated prediction.

## Final result

The polished draft combines KPI cards, shared filters, an interactive map, a timeline, industry adoption and employment comparisons, and a forecast panel. It supports an overview-to-detail workflow: filter the dashboard, select a country, inspect the coordinated views, and hover or brush the bar charts to focus on particular industries.

### Run locally

Install [Node.js and npm](https://nodejs.org/) and [Git](https://git-scm.com/) first. Then clone the repository and enter its directory:

```bash
git clone https://github.com/KamalDhital/data-visualization-student-starter.git
cd data-visualization-student-starter
```

Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the URL printed by Vite and choose the project you want to view. To build the application for production, run `npm run build`.

Alternatively, on the [GitHub repository page](https://github.com/KamalDhital/data-visualization-student-starter), choose **Code → Download ZIP**, extract the archive, and open a terminal in the extracted folder before running the install and start commands above.

## Next steps and takeaways

The main lesson was that a useful visualization starts with a question and a feasible dataset. A map or chart becomes more valuable when users can understand its metric, connect it to other views, and inspect a focused subset without losing context.

With more time, I would conduct task-based usability sessions, verify aggregations and geographic matches against the source data, and make source and metric definitions more visible in the interface. I would also improve keyboard access, test small-screen layouts, explore comparisons between multiple countries or industries, and evaluate whether additional compatible datasets can support research or investment relationship views. Any more sophisticated forecast would need an explicit methodology and validation against held-out data.
