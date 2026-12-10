# AI & Technology Trends Explorer

## Introduction and goal

AI adoption is changing across industries and countries, but the information needed to understand it is often spread across separate datasets and reports. I created the **AI & Technology Trends Explorer** to bring several perspectives together in one interactive dashboard. Its goal is to help a technology analyst, student, or other curious reader move from a broad overview to questions about a particular year, region, country, or industry.

The project asks questions such as: Which industries have higher AI adoption? How does adoption vary geographically? How do adoption and workforce indicators change under different filters? The aim is to support exploration and comparison, not to establish that one trend causes another.

## From idea to prototype

### Choosing a direction

My first exploration considered healthcare costs, social media bots, AI and technology trends, and transportation safety. I chose AI trends because the topic supported several complementary kinds of analysis: change over time, geographic differences, industry comparisons, and quantitative indicators. The initial sketch combined a timeline, map, and comparison charts in a single dashboard.

### Revising the vision

The first idea was broad: it included research, investment, adoption, and workforce measures across many possible sources. The revised vision made the design more task-centered. Instead of choosing charts first, I identified what a user should be able to do: find trends, compare groups, filter a subset, and move from an overview to details. That shift also exposed a scope problem: combining many datasets would require compatible years, geographies, categories, and definitions. I therefore prioritized a coherent working dataset and a smaller set of coordinated views.

The wireframe below shows the proposed dashboard layout, followed by the intended user journey from an overview to insights.

<img src="docs/images/AI_Tech_Trends_Wireframe.png" alt="Revised north-star dashboard wireframe" width="700">

*The revised wireframe brought the overview, filters, map, timeline, industry comparison, and workforce view into a common layout.*

<img src="docs/images/AI_Tech_Trends_User_Journey.png" alt="Proposed user journey from overview to insights" width="500">

*The user journey describes a path from the overall dashboard through a region and country to comparisons and trends.*

<br>

### Building and refining the dashboard

The Week 6 prototype was the first working version. It used the bundled Global AI Tool Adoption data to test whether company records and country and industry summaries could support filters, aggregation, geographic comparison, and temporal analysis. It included summary cards, year/industry/region filters, country and industry views, a timeline, workforce indicators, and an early forecasting panel.

The prototype showed that the dataset could support the central workflow, while the revised project notes identified stronger linked interactions, clearer tooltips, and better explanation of data limitations as areas for improvement. Later iterations developed the dashboard around those priorities: country selection coordinates the other views, the timeline offers more detailed exploration, and the bar charts support hover highlighting, tooltips, and brushing. The original relationship scatterplot and some broader research-focused ideas remain future possibilities rather than completed features. The prototype visuals above are design artifacts; the project notes propose task-based user testing, but do not document a completed formal usability study.

## Challenges and key decisions

- **Turning a broad topic into a useful task.** AI research, investment, adoption, and workforce effects could each be a separate project. I focused the implementation on the available adoption dataset and questions the included fields can support.
- **Coordinating different views.** Shared year, industry, and region filters provide a consistent starting point. Selecting a country narrows the linked timeline, industry, workforce, and forecast views; reset returns the dashboard to its default state.
- **Making comparisons readable.** Ranked horizontal bars encode industry values by length, while the workforce chart uses a zero baseline to distinguish positive and negative net values. Hovering and brushing fade other rows so users can focus on a subset, and tooltips provide values on demand.
- **Handling geographic data.** The map converts a world TopoJSON dataset into geographic features and uses country coordinates for markers associated with the bundled data. Geographic coverage is therefore limited to countries represented and mapped in the project.
- **Keeping the forecast interpretable.** The next-quarter value is a simple continuation of the average quarterly change, bounded between 0% and 100%. It is an exploratory signal, not a validated prediction.

## Final result

The polished draft combines KPI cards, shared filters, an interactive map, a timeline, industry adoption and employment comparisons, and a forecast panel. It supports an overview-to-detail workflow: filter the dashboard, select a country, inspect the coordinated views, and hover or brush the bar charts to focus on particular industries.

**Video walkthrough:** [Watch the demo presentation](https://youtu.be/KVC-IUfZ6Uo)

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

## Data and implementation

The working data is the Global AI Tool Adoption dataset described in the project notes as coming from Kaggle. Its bundled files are in [`public/data/global_ai_tool_adoption/`](public/data/global_ai_tool_adoption/): company-level adoption records, country AI indicators, and industry summaries. The application uses React, TypeScript, D3, and Vite; the polished project code is in [`src/assignments/Final Project Polished Draft/`](src/assignments/Final%20Project%20Polished%20Draft/).

The data describes the supplied records and their definitions; it should not automatically be interpreted as a representative measurement of all companies or countries. Comparisons depend on available records and the active filters, and the dashboard does not establish causation. The [revised project exploration](docs/FINAL_PROJECT_EXPLORATION_REVISED.md) contains the broader vision, source discussion, and proposed validation plan.

## Next steps and takeaways

The main lesson was that a useful visualization starts with a question and a feasible dataset. A map or chart becomes more valuable when users can understand its metric, connect it to other views, and inspect a focused subset without losing context.

With more time, I would conduct task-based usability sessions, verify aggregations and geographic matches against the source data, and make source and metric definitions more visible in the interface. I would also improve keyboard access, test small-screen layouts, explore comparisons between multiple countries or industries, and evaluate whether additional compatible datasets can support research or investment relationship views. Any more sophisticated forecast would need an explicit methodology and validation against held-out data.
