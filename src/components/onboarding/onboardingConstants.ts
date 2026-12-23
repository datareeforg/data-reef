import { Guides, OnboardingRole as UserRole } from './onboardingTypes.ts';

export const GUIDE_CONTENT: Guides = {
  [UserRole.Monitor]: {
    title: "Welcome, Sustainability Monitor!",
    intro: "A Comprehensive Guide to the DataReef Dashboard. Welcome to the team! As a Monitor for your destination, you play the most critical role in this entire process. Your mission is to gather accurate data, set ambitious goals, and collaborate with your team to drive real, measurable progress in sustainable tourism. This platform is designed to be your all-in-one workspace. It combines a detailed questionnaire with powerful AI assistants, data visualization tools, and a collaboration hub. This guide will walk you through every feature, helping you become an expert user.",
    sections: [
      {
        title: "1. Getting Started: Your First Login",
        content: `
          <p>Your journey begins at the welcome screen.</p>
          <p><strong>Sign In:</strong> Click the person icon in the top-right corner and sign in with the email address that was assigned to you. This creates your secure, local profile on your browser.</p>
          <p><strong>Select Your Destination:</strong> From the dropdown menu, choose the destination you've been assigned to manage (e.g., "St. Petersburg"). Once you select your destination, you'll be taken to the main application interface.</p>
          <p>It's composed of three key areas:</p>
          <ul>
            <li><strong>The Left Sidebar:</strong> This is your primary navigation and control center. It contains the questionnaire sections, map tools, and other key features.</li>
            <li><strong>The Main Content Area:</strong> This is where you'll do most of your work, whether it's filling out the form, analyzing the dashboard, or interacting with the map.</li>
            <li><strong>The Top Header Bar:</strong> This bar provides quick-toggles between the main views (Form, Goals, Dashboard, Map, Community) and gives you access to your settings and other tools.</li>
          </ul>
        `
      },
      {
        title: "2. The Human-in-the-Loop Philosophy: AI vs. Human Data",
        content: `
          <p>This platform is designed with a core philosophy: your local expertise is the ultimate source of truth. The AI assistant is a powerful tool, but it is just that—a tool, designed to support and accelerate your work, not replace it. This guide explains how to effectively use the AI features while ensuring the data you gather is as accurate and reliable as possible.</p>
          <h2>Why Human-Entered Answers Are Our Goal</h2>
          <p>The goal of this assessment is to create a true, verified, and defensible snapshot of your destination's sustainability performance. This can only be achieved through the diligent work of human experts like you. Your local knowledge, your ability to contact local stakeholders, and your critical judgment are things no AI can replicate.</p>
          <p>A human-verified answer is the gold standard. It signifies that an expert has taken responsibility for that data point, ensuring it is current, contextually appropriate, and trustworthy.</p>
          <h2>The "Show AI-Generated Answers" Toggle: Your Focus Tool</h2>
          <p>You will find a toggle switch in your Settings Panel (accessible via your user avatar) labeled "Show AI-Generated Answers." By default, this is turned OFF, and this is intentional.</p>
          <p><strong>Why is it off by default?</strong></p>
          <p>We want to encourage a "human-first" approach. By starting with a clean slate, you are prompted to rely on your own research, knowledge, and local contacts first. This prevents the "confirmation bias" that can occur when an answer is already pre-filled, ensuring a more objective and thorough initial data collection effort.</p>
          <p><strong>When should you turn it ON?</strong></p>
          <p>Turn the toggle on when you need a research assistant. Think of it as switching from "data entry mode" to "research mode." It's perfect for when you:</p>
          <ul>
            <li>Are stuck on a particularly difficult quantitative question.</li>
            <li>Don't know where to begin looking for a specific policy document.</li>
            <li>Want to see if a public data source exists before making phone calls.</li>
          </ul>
          <h2>The Monitor's Workflow: How to Handle an AI Answer</h2>
          <p>When you use the "✨ AI Research" button or view an AI-generated answer, you are seeing the result of a rapid, automated search. Sometimes, this will be the most up-to-date, authoritative source of truth available online at that moment. Other times, it may be a good starting point that requires your expertise to refine.</p>
          <p>Here is the recommended workflow when you encounter an AI-generated answer:</p>
          <ol>
            <li><strong>Critically Evaluate the Source:</strong> This is the most important step.
              <ul>
                <li><strong>Look at the URL:</strong> Is it an official source (e.g., a .gov website, a university study, the official DMO report)? Or is it a less reliable source like a blog post or an old news article?</li>
                <li><strong>Check the Date:</strong> Look for a publication date on the source page. Is the data from last month or five years ago? Sustainability data can change quickly.</li>
              </ul>
            </li>
            <li><strong>Investigate for a Better Source:</strong> Use the AI's finding as a starting point. Can you find a more recent version of the same report? Is there a different government department that might have more accurate data? Use the Data Collection Guide (📖) to help you identify other potential sources.</li>
            <li><strong>Adopt, Edit, or Replace:</strong> Based on your investigation, take one of the following actions:
              <ul>
                <li><strong>Adopt as Truth:</strong> If you determine the AI's source is indeed the best, most current, and most authoritative source available, then your job is to verify it. By clicking "Save" or simply editing the field and saving it, you are converting the answer from "AI-Generated" to "Human-Verified." It is now considered the primary answer.</li>
                <li><strong>Edit for Accuracy:</strong> If the AI found the right document but pulled a slightly outdated number, or if the answer needs more context, edit the value and/or the source field to be more accurate. Your edit will make it a human-verified answer.</li>
                <li><strong>Replace with a Better Source:</strong> If your own research uncovers a more reliable or more recent source, use that one instead. Replace the AI's answer and source URL with your superior findings.</li>
              </ul>
            </li>
          </ol>
          <h2>Your Long-Term Role</h2>
          <p>Think of the AI as a research intern who can quickly find publicly available documents. Your role is that of the senior analyst who verifies the intern's work and uses deeper knowledge to find the data that isn't easily searchable.</p>
          <p>Once an answer is human-verified (even if it originated from the AI), it becomes part of the official record. Your ongoing role is to monitor that source of truth and update the answer in the future as new data becomes available. The "Last Edited" timestamp on each section helps you and your team keep track of when the data was last validated.</p>
          <p>By following this "human-in-the-loop" process, you ensure that the final assessment is not just a collection of data points, but a credible, expert-validated report that can confidently be used to drive meaningful change.</p>
        `
      },
      {
        title: "3. The Core Task: The Sustainability Questionnaire (Form View)",
        content: `
          <p>Your Team has access to all 20 metric groups containing questions related to your community. You, as a subject matter expert will have the ability to edit and monitor changes for the questions in the metric group you assigned yourself to.</p>
          <h2>Navigating Sections</h2>
          <p>The sidebar is organized into accordions, each representing a key sustainability metric group (e.g., "Water Management," "Cultural Heritage"). The small badge shows your progress for that section (e.g., 8/19). Click any header to expand it and see the list of questions.</p>
          <p><strong>The Progress Bar:</strong> At the top of the sidebar, the multi-colored progress bar gives you an at-a-glance overview of your total completion across all sections. Hover over any colored segment to see which section it represents.</p>
          <h2>Answering Questions & The Power of AI</h2>
          <p>Clicking a question in the sidebar will jump you to its location in the main content area. Here's how to tackle each one and use your AI co-pilot:</p>
          <ul>
            <li><strong>Question Types:</strong> The form uses various input types, from simple True/False toggles and number inputs to file uploads and text areas for detailed descriptions.</li>
            <li><strong>The "Source" Field:</strong> Every piece of data you enter is more valuable with a source. For any answer you provide, especially if it's from AI research or an external document, always include a source URL or document name. This is crucial for transparency and verification.</li>
            <li><strong>AI vs. Human Answers:</strong> The app distinguishes between AI-generated and human-entered data. Any answer you manually type or edit is considered "human-verified" and becomes the primary source of truth.</li>
          </ul>
          <h2>Your AI Assistant Toolkit (The ✨ Buttons)</h2>
          <p>You are not alone in this data-gathering mission! You have a powerful AI assistant integrated directly into each question card.</p>
          <ul>
            <li><strong>✨ AI Research (For Numbers & True/False):</strong> For questions that require a specific number or a simple yes/no, this button is your best friend. The AI will perform a targeted web search, find the answer from an authoritative source, and automatically fill in the value, the source URL, and a rationale explaining its finding.</li>
            <li><strong>✨ Suggest (For Text Areas):</strong> Feeling stuck on a descriptive question? Click "Suggest." The AI will generate a helpful, one or two-sentence placeholder tailored to your destination, guiding you on what a comprehensive answer should include.</li>
            <li><strong>✨ Generate Template (For Plans):</strong> For complex questions about creating a plan (e.g., "Detail the visitor management plan..."), this button is a game-changer. The AI will generate a complete, well-structured markdown template in the text area, including key sections and guiding points specific to your destination.</li>
            <li><strong>✨ Generate Image (For File Uploads):</strong> Instead of searching for stock photos, use this button on image upload questions. The AI will generate a unique, high-quality, and contextually relevant image for you and attach it automatically.</li>
          </ul>
        `
      },
      {
        title: "4. Setting Targets: The Goals View",
        content: `
          <p>Data is just the beginning. The Goals view is where you turn that data into action.</p>
          <p><strong>What it is:</strong> This view filters the questionnaire to show only quantifiable (number) questions, allowing you to set future targets.</p>
          <p><strong>Using the Goal Card:</strong> For each metric, you'll see the Current value you entered and a field to set a Goal. As you work toward your goal, the progress bar will update. You can also add a Target Date and Notes for context.</p>
          <p><strong>✨ AI Assist for Goals:</strong> Not sure what a good target is? Click the "✨ Assist" button. The AI will analyze the current value and the overall context of your assessment to suggest a goal that is both ambitious and achievable.</p>
        `
      },
      {
        title: "5. Visualizing Your Data: The Dashboard View",
        content: `
          <p>The Dashboard is your high-level analytical hub. It visualizes the data you've entered, making it easy to spot trends and identify priorities.</p>
          <p><strong>✨ Generate AI Summary:</strong> Click this button at the top to have the AI generate a professional report, complete with an Executive Summary, Key Strengths, Areas for Improvement, and Actionable Recommendations.</p>
          <h2>Visual Insights</h2>
          <p>The dashboard includes several powerful charts:</p>
          <ul>
            <li><strong>Waste Sankey Chart:</strong> Visualizes the flow of waste from production to recycling and landfill.</li>
            <li><strong>Energy Chart:</strong> Shows the mix of renewable vs. non-renewable energy consumption.</li>
            <li><strong>Word Cloud:</strong> Pulls key themes from your long-form text answers.</li>
          </ul>
          <p><strong>AI Section Summaries:</strong> Within each section on the dashboard, the AI provides a brief analysis of your performance and visualizes how your answers align with the UN Sustainable Development Goals (SDGs).</p>
        `
      },
      {
        title: "6. Geospatial Insights: The Map View",
        content: `
          <p>The Map view is an interactive workspace for managing your destination's Points of Interest (POIs) and creating tours.</p>
          <p><strong>✨ AI POI Discovery:</strong> This is one of the most powerful features. Click this button in the sidebar, and the AI will read through all your text-based answers, identify any mention of a specific place (e.g., "Sunken Gardens," "the city pier at 2nd Ave NE"), and automatically plot it on the map as a new, "staged" POI.</p>
          <p><strong>Interactive Tour Creation:</strong> Click the 🗺️ Create Tour button on the map to enter "selection mode." Click on any POI markers on the map to add them to your tour. They will glow so you can see your selection. Once you've selected at least two points, the Build Tour button will become active. A modal will open where you can name your tour, add a description, and choose a tour type (e.g., walking). Click ✨ Generate AI-Optimized Tour. The AI will calculate the most efficient route between your selected points, draw it on the map, and save the tour.</p>
        `
      },
      {
        title: "7. Collaboration Hub: The Community View",
        content: `
          <p>Sustainability is a team sport. The Community view is your dedicated space to connect with other Monitors and Administrators for your destination.</p>
          <ul>
            <li><strong>Team Tab:</strong> See a gallery of all team members. The Stakeholder Network graph visualizes connections between users based on the questionnaire sections they are assigned to edit.</li>
            <li><strong>Forum Tab:</strong> This is your message board. Ask questions, share resources, or brainstorm ideas. You can create new posts, comment on others, add reactions, and even @mention other users to get their attention.</li>
            <li><strong>Conference Tab:</strong> Need to talk face-to-face? Schedule a Call: Use the button to open a modal and schedule a future meeting with specific team members. On-Demand Venue: The "Virtual Venue" is an always-on video conference room. Just click "Break Out" to jump in for an impromptu meeting.</li>
          </ul>
        `
      },
      {
        title: "8. A Deep Dive into the 12 Blue Community Strategies",
        content: `
          <p>Here is a detailed breakdown of each Blue Community strategy and how it connects directly to the questions you'll be answering.</p>
          <h2>1. Improve Building Design</h2>
          <p><strong>Importance:</strong> For coastal communities, this means building resiliently to withstand hurricanes, flooding, and sea-level rise, while also minimizing the environmental footprint of construction.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Sustainable Construction</li>
            <li>Questions:
              <ul>
                <li>q84a: (Environmental Impact Assessment) - Ensures that the environmental effects of new construction on sensitive coastal zones are considered.</li>
                <li>q86a: (Disaster Reduction Standards) - Directly measures whether buildings are designed to withstand coastal-specific hazards like hurricanes and flooding.</li>
              </ul>
            </li>
          </ul>
          <h2>2. Promote Mass Transportation</h2>
          <p><strong>Importance:</strong> Reducing vehicle traffic in coastal areas helps lower carbon emissions, improves air quality, and, crucially, reduces polluted runoff from roads that can harm marine ecosystems.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Transportation, Climate & Air Quality</li>
            <li>Questions:
              <ul>
                <li>q89a: (Mass Transit Use) - Measures the success of public transit systems.</li>
                <li>q90a, q91a, q92a: (Bike/Pedestrian Trails) - Measures the availability of low-impact alternatives to cars.</li>
                <li>q120a: (Policies for Mass Transit) - Assesses if there is a formal strategy to encourage transit use.</li>
              </ul>
            </li>
          </ul>
          <h2>3. Reduce Energy Use</h2>
          <p><strong>Importance:</strong> High energy consumption contributes to climate change, which is the root cause of sea-level rise and ocean acidification—two of the greatest threats to coastal destinations.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Energy Management</li>
            <li>Questions:
              <ul>
                <li>q60a: (Total Energy Consumption) - The baseline metric for the destination's energy footprint.</li>
                <li>q61a: (Renewable Energy) - Measures the shift away from fossil fuels.</li>
                <li>q62a: (GHG Emissions) - Directly tracks the output of climate-warming gases.</li>
              </ul>
            </li>
          </ul>
          <h2>4. Water Conservation</h2>
          <p><strong>Importance:</strong> Coastal aquifers are highly susceptible to saltwater intrusion if over-drained. Conserving freshwater is essential for the long-term viability of the community.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Water Management</li>
            <li>Questions:
              <ul>
                <li>q64a & q69a: (Freshwater Consumption) - Key metrics for understanding water demand.</li>
                <li>q65a: (Water Reclamation) - Measures efforts to reuse water and reduce strain on freshwater sources.</li>
                <li>q129a: (Aquifer Protection Policy) - Checks for a formal plan to prevent depletion of community water supplies.</li>
              </ul>
            </li>
          </ul>
          <h2>5. Improve Waste & Wastewater Management</h2>
          <p><strong>Importance:</strong> This is one of the most direct impacts on marine health. Untreated wastewater and poorly managed solid waste lead directly to ocean pollution, harming coral reefs, marine life, and human health.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Waste & Wastewater Management</li>
            <li>Questions:
              <ul>
                <li>q71a & q72a: (Sewage Treatment) - Directly measure the effectiveness of wastewater treatment before it enters the environment.</li>
                <li>q73a, q74a, q75a: (Waste Volumes) - Track the entire lifecycle of solid waste, from production to recycling and landfill.</li>
              </ul>
            </li>
          </ul>
          <h2>6. Reduce Use of Plastic</h2>
          <p><strong>Importance:</strong> Plastic pollution is a global crisis for marine ecosystems. It entangles wildlife, breaks down into microplastics, and pollutes beaches.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Waste Reduction (Plastics)</li>
            <li>Questions: This entire section, q96a (Bags), q97a (Straws), and q98a (Lids), is a direct measurement of the destination's progress in implementing this core Blue Community strategy.</li>
          </ul>
          <h2>7. Promote Local, Organic, or Hydroponic Food</h2>
          <p><strong>Importance:</strong> Sourcing food locally reduces transportation emissions ("food miles"). Promoting organic farming is especially critical for coastal areas, as it reduces the use of chemical fertilizers that run off into waterways and cause harmful algal blooms.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Local Food Sourcing, Environmental Protection</li>
            <li>Questions:
              <ul>
                <li>q100a: (Local Sourcing Programs) & q102a: (Farmers Markets) - Measure the strength of the local food system.</li>
                <li>q101a: (Composting) - A key part of a sustainable food cycle that reduces landfill waste.</li>
                <li>q131a: (Fertilizer Reduction Program) - Directly addresses the problem of nutrient pollution from agriculture.</li>
              </ul>
            </li>
          </ul>
          <h2>8. Promote Sustainable Seafood</h2>
          <p><strong>Importance:</strong> Coastal economies often depend on fishing. This strategy ensures that seafood is sourced in a way that protects local fish populations from overfishing and doesn't damage marine habitats.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Seafood Sourcing</li>
            <li>Questions: The entire section (q104a, q105a, q106a) is dedicated to tracking whether seafood is caught locally and how this is communicated, which are key indicators of a sustainable seafood program.</li>
          </ul>
          <h2>9. Protect Coastal Habitat & Cultural Heritage</h2>
          <p><strong>Importance:</strong> This strategy focuses on preserving the natural and cultural assets that make a coastal destination unique—from its mangroves, coral reefs, and dunes to its historic fishing villages and maritime traditions.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Habitat & Species Protection, Land Use & Biodiversity, Cultural Heritage</li>
            <li>Questions:
              <ul>
                <li>q108a: (Habitat Protection Programs) - Directly asks about efforts to protect coastal ecosystems.</li>
                <li>q109a & q132a: (Endangered Species Protection) - Measures protection for vulnerable marine and coastal wildlife.</li>
                <li>q51a: (Cultural Asset Conservation) & q54a: (Community Access to Sites) - Ensure the cultural fabric of the coastal community is preserved.</li>
              </ul>
            </li>
          </ul>
          <h2>10. Clean Marina Initiative</h2>
          <p><strong>Importance:</strong> Marinas can be concentrated sources of pollution from fuel spills, sewage discharge, and boat maintenance. The Clean Marina program provides a framework for best practices to minimize this impact.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Marinas</li>
            <li>Questions: q113a & q114a: These questions directly ask for the number of marinas and, crucially, how many are certified under a "Clean Marina" program.</li>
          </ul>
          <h2>11. Education</h2>
          <p><strong>Importance:</strong> Long-term sustainability depends on the behavior of both residents and visitors. Educational programs are essential for building a community-wide culture of environmental stewardship.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Education & Awareness</li>
            <li>Questions:
              <ul>
                <li>q116a: (Number of People Reached) - Measures the scale and impact of educational outreach.</li>
                <li>q117a: (Top Education Groups) - Identifies the key organizations leading these efforts in the community.</li>
              </ul>
            </li>
          </ul>
          <h2>12. Planning, Policy, and Management</h2>
          <p><strong>Importance:</strong> This is the foundational strategy. Without official plans, policies, and a dedicated management body, all other efforts lack structure and authority.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Governance & Planning, Environmental Protection</li>
            <li>Questions:
              <ul>
                <li>q14a: (Visitor Management Plan) - Essential for managing tourism pressure on coastal resources.</li>
                <li>q77a: (Land Use Planning) - Governs how the sensitive coastal zone is developed.</li>
                <li>q127a: (Ecosystem Protection Policy) - The formal policy that enables habitat protection.</li>
              </ul>
            </li>
          </ul>
          <p>By using this guide, you can see how answering each question contributes to a larger, practical strategy for coastal sustainability, connecting your data entry to real-world outcomes.</p>
        `
      },
      {
        title: "9. Your Power Tools & Resources",
        content: `
          <p>Several other tools are available to make your job easier.</p>
          <ul>
            <li><strong>Data Sync Panel (Checks Icon):</strong> Here you can Export your current data to XLSX, JSON, or CSV for offline analysis or sharing. You can also download templates to fill out data in bulk.</li>
            <li><strong>Info Hub (Grid Icon):</strong> This is your built-in research library. It contains detailed information on the GSTC Criteria, UN SDGs, and other frameworks to help you understand the context behind the questions.</li>
            <li><strong>Recording Studio (Video Camera Icon):</strong> A picture is worth a thousand words. Use the studio to record video testimonials, take photos of locations, or record audio notes. You can then directly assign this media as the answer to any file-upload question.</li>
            <li><strong>Data Collection Guide (Book Icon in Sidebar):</strong> This is your most important resource. If you're ever stuck on where to find data for a question, open this guide. It provides actionable steps, search terms, and direct links for each section. You can even use the "Research Contacts" button inside to have the AI find relevant local experts for you.</li>
          </ul>
        `
      },
      {
        title: "10. A Guide to the Recording Studio: Capturing Proof and Evidence",
        content: `
          <p>The Recording Studio is a powerful, built-in tool that allows you to capture video, photos, and audio recordings directly within the app and assign them as evidence to specific questions. This is crucial for verifying claims, showcasing best practices, and telling a richer, more compelling story about your destination's sustainability journey.</p>
          <p>Instead of justsaying you have a new recycling program, use the studio to record a short video of it in action. Instead of describing an accessible pathway, take a photo of the ramp. This is how you "show, don't tell."</p>
          <h2>1. Accessing the Recording Studio</h2>
          <p>For users with Monitor or Admin roles, the Recording Studio is always accessible from the main sidebar.</p>
          <p>Look for the video camera icon (📹). Clicking it will open the Recording Studio in a full-screen modal window, ready for you to start capturing.</p>
          <h2>2. The Three-Step Workflow: Record, View, Assign</h2>
          <p>The studio is organized into a simple, three-tab workflow.</p>
          <p>This is your main interface for capturing media.</p>
          <ul>
            <li><strong>Select Media Type:</strong> At the top of the screen, you'll see three icons: Video (📹), Photo (📷), and Audio (🎤). Select the type of media you wish to capture. The app will automatically request the necessary camera and/or microphone permissions from your browser.</li>
            <li><strong>Troubleshooting Tip:</strong> If the camera or microphone doesn't start, an error message will guide you. This is usually because you need to grant permission in your browser's settings or because another application (like Zoom or Teams) is currently using the device.</li>
            <li><strong>The Preview Window:</strong> For Video and Photo modes, you'll see a live preview from your camera. For Audio mode, you'll see an icon indicating that the microphone is ready.</li>
            <li><strong>Full-Screen Mode:</strong> Use the "Break Out" (expand) icon to make the recording view full-screen, which is especially useful on mobile devices for a better view.</li>
          </ul>
          <p><strong>To Record a Video or Audio Clip:</strong></p>
          <ul>
            <li>Click the large, red, pulsing Record Button.</li>
            <li>The recording will begin, and a red "recording" indicator will appear.</li>
            <li>You can use the Pause/Resume Button (⏸️ / ▶️) to temporarily halt and continue recording.</li>
            <li>When you're finished, click the Stop Button (⏹️).</li>
          </ul>
          <p><strong>To Take a Photo:</strong></p>
          <ul>
            <li>Frame your shot using the preview window.</li>
            <li>Click the large, blue Camera Button (📷).</li>
          </ul>
          <p>Once you stop recording or take a photo, the app will automatically save the media and move you to the next step.</p>
          <p>This tab is for reviewing your captured media and adding essential context.</p>
          <ul>
            <li><strong>Preview:</strong> Your video, photo, or audio clip will be displayed in a preview player. Make sure it's clear and captures what you intended.</li>
            <li><strong>Add a Description:</strong> This is a crucial step! In the text box, write a clear, concise description of what the media shows. This description will be saved as the "Source" for the answer.</li>
            <li><strong>Good Example:</strong> "Video of new dual-stream recycling and compost bins installed at Central Beach Park on May 15, 2024."</li>
            <li><strong>Bad Example:</strong> "bins"</li>
            <li><strong>Your Options:</strong>
              <ul>
                <li><strong>Delete & Retake:</strong> Not happy with the capture? Click this to discard it and return to the "Record" tab to try again.</li>
                <li><strong>Download:</strong> Saves a copy of the media file directly to your device for your own records.</li>
                <li><strong>Save & Assign:</strong> Confident in your media and description? Click this to proceed to the final step.</li>
              </ul>
            </li>
          </ul>
          <p>This is where you connect your captured media to a specific question in the assessment.</p>
          <ul>
            <li><strong>Select a Question:</strong> Use the dropdown menu to choose the file-upload question you want this media to answer. The list is filtered to show only relevant questions.</li>
            <li><strong>Review Description:</strong> You'll see the description you wrote in the previous step. You can still make edits here if needed.</li>
            <li><strong>Assign to Question:</strong> Click this button to finalize the process.</li>
          </ul>
          <p>Once assigned, the Recording Studio will close, and you will see your new file attached to the corresponding QuestionCard in the questionnaire, with your description serving as the verifiable source.</p>
          <h2>Best Practices for High-Quality Evidence</h2>
          <ul>
            <li><strong>Clarity is Key:</strong> Ensure your videos are stable, photos are in focus, and audio is free from excessive background noise.</li>
            <li><strong>Be Concise:</strong> A short, 15-30 second video clip is often more effective than a long one.</li>
            <li><strong>Context is Everything:</strong> Your description turns a simple photo into powerful evidence. Always explain what the viewer is seeing and why it's relevant.</li>
            <li><strong>Think Like an Auditor:</strong> Capture media that provides undeniable proof of the claim being made for a question. If a policy is posted on a sign, a clear photo of that sign is excellent evidence.</li>
          </ul>
        `
      },
      {
        title: "11. A User's Guide to the Data Collection Guide & AI Contact Research",
        content: `
          <p>The biggest challenge in any sustainability assessment isn't answering the questions—it's finding the correct, verifiable data to answer them with. The Data Collection Guide is your built-in research assistant, designed to solve exactly that problem. It provides expert-level guidance for each section and uses AI to help you find the right people to contact for the information you need.</p>
          <h2>1. Accessing the Data Collection Guide</h2>
          <p>For users with Monitor or Admin roles, the guide is always just one click away.</p>
          <ul>
            <li><strong>Location:</strong> Look for the book icon (📖) in the main sidebar on the left.</li>
            <li><strong>Action:</strong> Clicking this icon will open the "Data Collection Guide" in a large, full-screen modal window, laid over your current view.</li>
          </ul>
          <h2>2. Navigating the Guide's Content</h2>
          <p>The guide is organized to mirror the questionnaire, making it incredibly intuitive to use.</p>
          <ul>
            <li><strong>Section Navigation (Left Panel):</strong> The panel on the left side of the modal contains a list of every section in the assessment, from "Contact Information" to "Success Story."</li>
            <li><strong>Switching Topics:</strong> Simply click on any section name in the list to instantly load its specific data-gathering instructions into the main content area on the right.</li>
            <li><strong>Destination-Specific Advice:</strong> The guide is smart. All the advice, links, and search terms it provides are automatically tailored to the destination you are currently working on (e.g., "St. Petersburg").</li>
          </ul>
          <h2>3. What the Guide Tells You (For Each Section)</h2>
          <p>For every section, the guide provides a detailed, step-by-step research plan. Here's what you'll find:</p>
          <ul>
            <li><strong>"Actionable Steps":</strong> This is a numbered list of concrete actions to take. It tells you exactly where to look for the data, such as the official city website, the county's public works department, or a specific state-level agency.</li>
            <li><strong>"Keywords for Searching":</strong> The guide provides optimized search terms to use in Google or on government websites, helping you cut through the noise and find official documents and reports more quickly (e.g., "{destination} county solid waste annual report").</li>
            <li><strong>"Helpful Resources":</strong> These are direct, clickable links to authoritative national or state-level databases and tools that are essential for data collection, such as the U.S. Census Bureau, the EPA's AirNow.gov, or the MIT Living Wage Calculator.</li>
          </ul>
          <p>Think of this guide as an expert's cheat sheet. Before you spend hours searching, open the guide for the section you're working on and follow the steps provided.</p>
          <h2>4. The "Research Contacts" AI Feature: Finding the Experts</h2>
          <p>Sometimes, data isn't in a public report; you need to talk to a person. The "Research Contacts" feature is designed to find that person for you.</p>
          <p><strong>What it is:</strong> It's an AI-powered tool that acts as your virtual networking assistant. For any given section, it performs a targeted web search to identify the most relevant government departments, organizations, or individual experts in your destination who are responsible for that topic.</p>
          <p><strong>How to Use It:</strong></p>
          <ol>
            <li>Open the Data Collection Guide.</li>
            <li>Navigate to the section you need help with (e.g., "Water Management").</li>
            <li>At the top of the content area, you'll see a button labeled "Research Contacts" with an info icon (ℹ️). Click it.</li>
            <li>The button will change to a "Researching..." state while the AI performs its search. This may take a few moments.</li>
          </ol>
          <h2>5. Understanding the AI-Generated Contact Results</h2>
          <p>Once the search is complete, the results will appear directly below the button as a series of professional Contact Cards.</p>
          <p><strong>What's on the Card:</strong> Each card provides key information to help you connect with the right person or department:</p>
          <ul>
            <li>Name: The name of the organization (e.g., "City of St. Petersburg Water Resources Department") or individual.</li>
            <li>Title/Role: The specific title or role of the person or department.</li>
            <li>Website: A direct, clickable link to their official website.</li>
            <li>Email: A general contact email address, if publicly available.</li>
            <li>Phone: A general contact phone number, if publicly available.</li>
          </ul>
          <p><strong>What to Do with the Information:</strong> Use these contacts to ask for specific data points. For example, if you're looking for water consumption data, you now know to call the Water Resources Department. This saves you the time of navigating complex government directories and gets you directly to the source.</p>
          <p>By using the Data Collection Guide and its "Research Contacts" feature as your first step, you will dramatically speed up your data-gathering process, improve the accuracy and credibility of your assessment, and build a valuable network of local subject matter experts.</p>
        `
      },
      {
        title: "12. Managing Your Account: The Settings Panel",
        content: `
          <p>Click your avatar in the top-right corner to open your Settings.</p>
          <ul>
            <li><strong>Data & AI:</strong> The "Show AI-Generated Answers" toggle is a key feature. When OFF, all AI-researched answers will be hidden, allowing you to focus on human-verified data. Toggle it ON to see the AI's findings.</li>
            <li><strong>User Profile & Branding:</strong> Update your name, title, bio, and avatar. You can also set a custom Primary Color to personalize your UI.</li>
            <li><strong>Accessibility:</strong> Adjust the application's Font Size for your comfort.</li>
            <li><strong>API Keys:</strong> This is where you will enter your personal API keys for services like Mapbox and Gemini. These are required to enable map features and AI assistance.</li>
          </ul>
        `
      }
    ],
    conclusion: "You are now equipped with the knowledge to be an effective and efficient Sustainability Monitor. Your work is vital to helping your destination thrive. Dive in, explore the tools, and don't hesitate to collaborate with your team. Good luck."
  },
  [UserRole.Stakeholder]: {
    title: "A Stakeholder's Guide to the Sustainability Dashboard",
    intro: "Welcome! This dashboard is a public portal designed to provide a transparent look into the sustainability performance of tourist destinations. As a stakeholder, you have a vital role in understanding this data to help foster informed conversations and encourage responsible tourism in our communities. This guide will walk you through how to navigate the dashboard, interpret the data, and use the built-in resources to learn more about the global standards that underpin this assessment.",
    sections: [
      {
        title: "1. Getting Started: Choosing a Destination",
        content: `
          <p>Your journey begins on the welcome page, which offers a stunning visual introduction to one of the featured destinations.</p>
          <p><strong>Select a Destination:</strong> Use the main dropdown menu to choose the destination you wish to explore (e.g., "St. Petersburg," "Anna Maria Island").</p>
          <p><strong>Quick Access:</strong> If you've visited before, you may see a link to jump directly back to the last dashboard you viewed.</p>
          <p>Once you select a destination, you will be taken to its dedicated Stakeholder Dashboard.</p>
        `
      },
      {
        title: "2. The Human-in-the-Loop Philosophy: AI vs. Human Data",
        content: `
          <p>This platform is designed with a core philosophy: local expertise is the ultimate source of truth. While AI assistants help accelerate research, the goal is to have every data point verified by a human expert. This ensures the data is accurate, current, and trustworthy.</p>
          <h2>Understanding Data Sources</h2>
          <p>As you explore the dashboard, it's helpful to understand that data comes from two primary routes:</p>
          <ul>
            <li><strong>AI-Researched Data:</strong> An AI performs rapid searches of public information to provide a starting point. This is often a good initial finding but may require further validation.</li>
            <li><strong>Human-Verified Data:</strong> This is the gold standard. It means a human expert (a "Monitor") has critically evaluated, edited, or directly entered the data, taking responsibility for its accuracy. The dashboard you are viewing prioritizes showing human-verified data.</li>
          </ul>
          <p>This "human-in-the-loop" process ensures that the final assessment is not just a collection of data points, but a credible, expert-validated report that can be used to drive meaningful change.</p>
        `
      },
      {
        title: "3. Navigating the Stakeholder Dashboard",
        content: `
          <p>This is your main view, providing a comprehensive, at-a-glance overview of the destination's sustainability assessment. The dashboard is designed for clarity and easy interpretation.</p>
          <h2>The Header Bar</h2>
          <p>At the top of the page, you'll find your primary navigation controls:</p>
          <ul>
            <li><strong>Destination Name:</strong> Confirms the dashboard you are currently viewing.</li>
            <li><strong>Destination Selector:</strong> Use this dropdown to switch between different destination dashboards without returning to the home page.</li>
            <li><strong>Metric Group Filter:</strong> By default, you see "ALL" metric groups. You can use this dropdown to focus on a specific area of interest, such as "Water Management" or "Cultural Heritage," which will filter the entire dashboard to show only that section's data.</li>
            <li><strong>Overall Progress Bar:</strong> This bar provides a quick visual of how complete the destination's self-assessment is across all sections.</li>
          </ul>
          <h2>Understanding the Sections & Metric Cards</h2>
          <p>The main content area is organized into sections, each representing a key sustainability category.</p>
          <p><strong>AI Analysis:</strong> At the top of each section, you'll find a special card generated by an AI assistant.</p>
          <ul>
            <li><strong>AI Summary:</strong> This provides a brief, professional analysis of the data within that section, highlighting strengths and potential areas for improvement. (Note: This summary only appears when at least 90% of the section's questions have been answered.)</li>
            <li><strong>SDG Alignment:</strong> This visual shows how the destination's performance in this section aligns with the relevant UN Sustainable Development Goals (SDGs). A fuller bar indicates stronger positive alignment.</li>
          </ul>
          <p><strong>Metric Cards:</strong> Each card within a section represents a single data point or "metric." Here's how to read them:</p>
          <ul>
            <li><strong>Metric Title:</strong> The specific question that was answered (e.g., "Percentage of freshwater reclaimed annually").</li>
            <li><strong>Finding:</strong> The main data point or answer provided for that metric.</li>
            <li><strong>Status:</strong> A color-coded tag indicating the current state: Complete (Green), In Progress (Yellow), Action Needed (Red), Incomplete (Gray).</li>
            <li><strong>Updated:</strong> Shows the date the section was last edited, giving you a sense of the data's freshness.</li>
            <li><strong>Details Button (ⓘ):</strong> Click the info icon to open a side panel with more details, including the specific source cited for that data point.</li>
          </ul>
          <h2>Special Visualizations</h2>
          <p>In certain sections, you will find charts that provide a deeper visual insight into the data: Waste Management Flow, Monthly Occupancy.</p>
          <p><strong>The Report Button:</strong> The floating blue button in the bottom-right corner is your tool for exporting data. Clicking this will download an Excel (XLSX) file containing all the metrics for the currently selected filter, allowing for offline analysis and sharing.</p>
        `
      },
      {
        title: "4. A Guide to Blue Community Strategies in Action",
        content: `
          <p>To help you better understand the data presented on the dashboard, this section explains the 12 Blue Community Strategies. These are practical, internationally recognized actions for protecting coastal and marine health. The metrics you see for this destination are designed to measure its performance against these critical strategies.</p>
          <h2>1. Improve Building Design</h2>
          <p><strong>Importance:</strong> Building resiliently to withstand hurricanes, flooding, and sea-level rise.</p>
          <p><strong>Look for metrics in:</strong> Sustainable Construction (e.g., Disaster Reduction Standards).</p>
          <h2>2. Promote Mass Transportation</h2>
          <p><strong>Importance:</strong> Reducing vehicle traffic to lower emissions and polluted runoff.</p>
          <p><strong>Look for metrics in:</strong> Transportation, Climate & Air Quality (e.g., Mass Transit Use, Bike/Pedestrian Trails).</p>
          <h2>3. Reduce Energy Use</h2>
          <p><strong>Importance:</strong> Combating climate change, sea-level rise, and ocean acidification.</p>
          <p><strong>Look for metrics in:</strong> Energy Management (e.g., Renewable Energy, GHG Emissions).</p>
          <h2>4. Water Conservation</h2>
          <p><strong>Importance:</strong> Protecting coastal aquifers from saltwater intrusion.</p>
          <p><strong>Look for metrics in:</strong> Water Management (e.g., Freshwater Consumption, Water Reclamation).</p>
          <h2>5. Improve Waste & Wastewater Management</h2>
          <p><strong>Importance:</strong> Preventing ocean pollution from untreated wastewater and solid waste.</p>
          <p><strong>Look for metrics in:</strong> Waste & Wastewater Management (e.g., Sewage Treatment levels).</p>
          <h2>6. Reduce Use of Plastic</h2>
          <p><strong>Importance:</strong> Addressing the global crisis of plastic pollution in marine ecosystems.</p>
          <p><strong>Look for metrics in:</strong> Waste Reduction (Plastics) (e.g., policies on plastic bags, straws).</p>
          <h2>7. Promote Local, Organic, or Hydroponic Food</h2>
          <p><strong>Importance:</strong> Reducing transportation emissions and fertilizer runoff that causes algal blooms.</p>
          <p><strong>Look for metrics in:</strong> Local Food Sourcing (e.g., Farmers Markets, Composting).</p>
          <h2>8. Promote Sustainable Seafood</h2>
          <p><strong>Importance:</strong> Protecting local fish populations from overfishing.</p>
          <p><strong>Look for metrics in:</strong> Seafood Sourcing (e.g., programs promoting local, sustainable catch).</p>
          <h2>9. Protect Coastal Habitat & Cultural Heritage</h2>
          <p><strong>Importance:</strong> Preserving the natural and cultural assets that make a coastal destination unique.</p>
          <p><strong>Look for metrics in:</strong> Habitat & Species Protection, Cultural Heritage (e.g., Habitat Protection Programs).</p>
          <h2>10. Clean Marina Initiative</h2>
          <p><strong>Importance:</strong> Minimizing pollution from marinas, such as fuel spills and sewage discharge.</p>
          <p><strong>Look for metrics in:</strong> Marinas (e.g., number of certified 'Clean Marinas').</p>
          <h2>11. Education</h2>
          <p><strong>Importance:</strong> Building a community-wide culture of environmental stewardship among residents and visitors.</p>
          <p><strong>Look for metrics in:</strong> Education & Awareness (e.g., reach of educational programs).</p>
          <h2>12. Planning, Policy, and Management</h2>
          <p><strong>Importance:</strong> The foundational plans and policies that enable all other sustainability efforts.</p>
          <p><strong>Look for metrics in:</strong> Governance & Planning (e.g., Visitor Management Plan, Land Use Planning).</p>
          <p>By seeing how the dashboard metrics align with these strategies, you can gain a deeper insight into the destination's real-world actions and its commitment to preserving its invaluable coastal environment.</p>
        `
      },
      {
        title: "5. The Info Hub & Map: Your Resource Center",
        content: `
          <p>While viewing a dashboard, you can open the Sidebar on the left. This is your portal to deeper context and geospatial information.</p>
          <h2>Sustainability Map & Tours</h2>
          <p>This widget provides a geographic view of the destination's sustainability assets.</p>
          <ul>
            <li><strong>Map View:</strong> A mini-map showing the location of published Points of Interest (POIs).</li>
            <li><strong>Tours:</strong> If any official tours have been created (e.g., a "Historic Walking Tour"), you can select and view their routes on the map.</li>
            <li><strong>Full-Screen Mode:</strong> Click the "expand" icon on the map widget to open a large, interactive map in a modal window for a more immersive experience.</li>
          </ul>
          <h2>The Info Hub Tabs</h2>
          <p>The lower part of the sidebar contains a powerful reference library to help you understand the global standards this assessment is based on: Metrics Tab, UN SDGs Tab, GSTC Tab, BC Tab.</p>
        `
      }
    ],
    conclusion: "Thank you for taking the time to engage with this data. By exploring these dashboards, you are participating in a global movement towards a more transparent, accountable, and sustainable tourism industry. Your informed perspective is invaluable."
  },
  [UserRole.Admin]: {
    title: "The Administrator's Handbook",
    intro: "A Complete Guide to Managing the DataReef Platform. Welcome, Administrator! You have the highest level of access and responsibility on this platform. Your role is to orchestrate the entire sustainability assessment process, from setting up new destinations and managing user accounts to overseeing data collection and ensuring the platform runs smoothly for everyone. This handbook is your comprehensive guide to every feature, with a special focus on the powerful administrative tools at your disposal.",
    sections: [
      {
        title: "1. The Admin's View: Getting Started",
        content: `
          <p>Your experience starts on the welcome screen, but your access is global.</p>
          <p><strong>Sign In:</strong> Click the person icon in the top-right and use your assigned Admin email to log in.</p>
          <p><strong>Select a Destination:</strong> You can select any destination from the dropdown to view or edit its data, just like a Monitor. However, your most powerful tools are in the Admin Dashboard, which is independent of the selected destination.</p>
        `
      },
      {
        title: "2. The Admin Dashboard: Your Central Command",
        content: `
          <p>The Admin Dashboard is your exclusive control center. You can access it in two ways: From the cogwheel or administrative icon in the main application's top header bar, or from the administrative icon in the sidebar. The dashboard has two primary tabs: Users and Destinations.</p>
          <h2>A. User Management Tab</h2>
          <p>This is where you control who has access to the platform and what they can do.</p>
          <ul>
            <li><strong>User List:</strong> You'll see a complete list of all users in the system. You can filter this list by destination to see the team for a specific location.</li>
            <li><strong>Fetch from Sheet:</strong> This is your bulk-onboarding tool. By linking a properly formatted Google Sheet, you can automatically import and create dozens of user accounts at once, including their roles and permissions.</li>
            <li><strong>Add User:</strong> To add a user manually, click this button to define their Name & Email, Role (User, Monitor, Admin), Team/Destination, and Editable Sections.</li>
            <li><strong>Edit User:</strong> Click "Edit" on any user to modify their name, role, or permissions at any time.</li>
            <li><strong>Delete User:</strong> This action permanently removes a user and their access from the platform.</li>
          </ul>
          <h2>B. Destinations Tab</h2>
          <p>This tab allows you to manage the locations being assessed.</p>
          <ul>
            <li><strong>Destination List:</strong> View all active destinations in the system.</li>
            <li><strong>Add Destination:</strong> This is a key admin workflow that launches a multi-step wizard for Details, Team, Questions & Users, and Image Generation.</li>
          </ul>
        `
      },
      {
        title: "3. The Human-in-the-Loop Philosophy: AI vs. Human Data",
        content: `
          <p>This platform is designed with a core philosophy: local expertise is the ultimate source of truth. The AI assistant is a powerful tool, but it is just that—a tool, designed to support and accelerate your team's work, not replace it. As an Admin, it's crucial to understand this philosophy to effectively guide your Monitors.</p>
          <h2>Why Human-Entered Answers Are The Goal</h2>
          <p>The goal is to create a true, verified snapshot of sustainability performance. This is achieved through the diligent work of human experts (Monitors). Their local knowledge and critical judgment are irreplaceable.</p>
          <p>A human-verified answer is the gold standard. It signifies that an expert has taken responsibility for that data point.</p>
          <h2>The "Show AI-Generated Answers" Toggle</h2>
          <p>Each Monitor and Admin has a toggle in their Settings Panel labeled "Show AI-Generated Answers." By default, this is OFF to encourage a "human-first" research approach.</p>
          <p><strong>Your role as Admin:</strong> Encourage your Monitors to use this tool strategically. They should turn it ON when they need research assistance, not as a replacement for their own investigation. The goal is for them to critically evaluate any AI finding, verify it, and ultimately save it as a "Human-Verified" answer.</p>
          <h2>The Workflow You Should Promote</h2>
          <p>Encourage your Monitors to follow this workflow for any AI-generated answer:</p>
          <ol>
            <li><strong>Critically Evaluate the Source:</strong> Is it official, reliable, and recent?</li>
            <li><strong>Investigate for a Better Source:</strong> Can they find a more authoritative or up-to-date document?</li>
            <li><strong>Adopt, Edit, or Replace:</strong> They should take ownership of the data by either adopting the AI answer (making it human-verified), editing it for accuracy, or replacing it entirely with their own superior findings.</li>
          </ol>
          <p>By promoting this "human-in-the-loop" process, you ensure the integrity and credibility of the data collected across all your destinations.</p>
        `
      },
      {
        title: "4. Core App Views (with Admin Privileges)",
        content: `
          <p>As an Admin, you have all the capabilities of a Monitor, but with universal access.</p>
          <ul>
            <li><strong>Form View:</strong> You can view and edit any question in any section for any destination. All the AI Assistant tools are available to you.</li>
            <li><strong>Goals View:</strong> You can set, view, and edit performance goals for any quantifiable metric across all destinations.</li>
            <li><strong>Dashboard View:</strong> You have full access to the data visualizations and can generate the high-level AI Summary report for any destination.</li>
            <li><strong>Map View:</strong> You can create and manage Points of Interest (POIs) and Tours for any destination, including using the powerful ✨ AI POI Discovery feature.</li>
            <li><strong>Community View:</strong> You can access the Team, Forum, and Conference areas for every destination.</li>
          </ul>
        `
      },
      {
        title: "5. Advanced Data & Media Tools",
        content: `
          <p>You have unrestricted access to all data import/export and media creation tools.</p>
          <ul>
            <li><strong>Data Sync Panel (Checks Icon):</strong> Export the complete dataset for any destination to XLSX, JSON, or CSV. Download templates for bulk data collection.</li>
            <li><strong>Recording Studio (Video Camera Icon):</strong> Use the studio to record video testimonials, take photos, or record audio notes, and assign them as answers.</li>
            <li><strong>Data Collection Guide (Book Icon in Sidebar):</strong> Your most important resource for finding data. Use the "Research Contacts" AI button to find local experts.</li>
          </ul>
        `
      },
      {
        title: "6. Understanding the 12 Blue Community Strategies",
        content: `
          <p>As an Administrator, understanding the 'why' behind the data is crucial for guiding your teams. This section provides a detailed breakdown of the 12 Blue Community Strategies. These practical, actionable strategies for coastal destinations form the foundation for many of the questions your Monitors will be answering. Familiarizing yourself with them will help you support your team and interpret their progress.</p>
          <h2>1. Improve Building Design</h2>
          <p><strong>Importance:</strong> Building resiliently to withstand hurricanes, flooding, and sea-level rise.</p>
          <p><strong>Relevant Sections:</strong> Sustainable Construction.</p>
          <h2>2. Promote Mass Transportation</h2>
          <p><strong>Importance:</strong> Reducing vehicle traffic to lower emissions and polluted runoff.</p>
          <p><strong>Relevant Sections:</strong> Transportation, Climate & Air Quality.</p>
          <h2>3. Reduce Energy Use</h2>
          <p><strong>Importance:</strong> Combating climate change, sea-level rise, and ocean acidification.</p>
          <p><strong>Relevant Sections:</strong> Energy Management.</p>
          <h2>4. Water Conservation</h2>
          <p><strong>Importance:</strong> Protecting coastal aquifers from saltwater intrusion.</p>
          <p><strong>Relevant Sections:</strong> Water Management.</p>
          <h2>5. Improve Waste & Wastewater Management</h2>
          <p><strong>Importance:</strong> Preventing ocean pollution from untreated wastewater and solid waste.</p>
          <p><strong>Relevant Sections:</strong> Waste & Wastewater Management.</p>
          <h2>6. Reduce Use of Plastic</h2>
          <p><strong>Importance:</strong> Addressing the global crisis of plastic pollution in marine ecosystems.</p>
          <p><strong>Relevant Sections:</strong> Waste Reduction (Plastics).</p>
          <h2>7. Promote Local, Organic, or Hydroponic Food</h2>
          <p><strong>Importance:</strong> Reducing transportation emissions and fertilizer runoff that causes algal blooms.</p>
          <p><strong>Relevant Sections:</strong> Local Food Sourcing, Environmental Protection.</p>
          <h2>8. Promote Sustainable Seafood</h2>
          <p><strong>Importance:</strong> Protecting local fish populations from overfishing.</p>
          <p><strong>Relevant Sections:</strong> Seafood Sourcing.</p>
          <h2>9. Protect Coastal Habitat & Cultural Heritage</h2>
          <p><strong>Importance:</strong> Preserving the natural and cultural assets that make a coastal destination unique.</p>
          <p><strong>Relevant Sections:</strong> Habitat & Species Protection, Land Use & Biodiversity, Cultural Heritage.</p>
          <h2>10. Clean Marina Initiative</h2>
          <p><strong>Importance:</strong> Minimizing pollution from marinas, such as fuel spills and sewage discharge.</p>
          <p><strong>Relevant Sections:</strong> Marinas.</p>
          <h2>11. Education</h2>
          <p><strong>Importance:</strong> Building a community-wide culture of environmental stewardship.</p>
          <p><strong>Relevant Sections:</strong> Education & Awareness.</p>
          <h2>12. Planning, Policy, and Management</h2>
          <p><strong>Importance:</strong> The foundational plans and policies that enable all other sustainability efforts.</p>
          <p><strong>Relevant Sections:</strong> Governance & Planning, Environmental Protection.</p>
          <p>By understanding how these strategies are woven into the assessment, you can better manage your teams, answer their questions, and appreciate how their data collection contributes to a globally recognized framework for coastal sustainability.</p>
        `
      },
      {
        title: "7. A Guide to the Recording Studio: Capturing Proof and Evidence",
        content: `
          <p>The Recording Studio is a powerful, built-in tool that allows you to capture video, photos, and audio recordings directly within the app and assign them as evidence to specific questions. This is crucial for verifying claims, showcasing best practices, and telling a richer, more compelling story about your destination's sustainability journey.</p>
          <p>Instead of justsaying you have a new recycling program, use the studio to record a short video of it in action. Instead of describing an accessible pathway, take a photo of the ramp. This is how you "show, don't tell."</p>
          <h2>1. Accessing the Recording Studio</h2>
          <p>For users with Monitor or Admin roles, the Recording Studio is always accessible from the main sidebar.</p>
          <p>Look for the video camera icon (📹). Clicking it will open the Recording Studio in a full-screen modal window, ready for you to start capturing.</p>
          <h2>2. The Three-Step Workflow: Record, View, Assign</h2>
          <p>The studio is organized into a simple, three-tab workflow.</p>
          <p>This is your main interface for capturing media.</p>
          <ul>
            <li><strong>Select Media Type:</strong> At the top of the screen, you'll see three icons: Video (📹), Photo (📷), and Audio (🎤). Select the type of media you wish to capture. The app will automatically request the necessary camera and/or microphone permissions from your browser.</li>
            <li><strong>Troubleshooting Tip:</strong> If the camera or microphone doesn't start, an error message will guide you. This is usually because you need to grant permission in your browser's settings or because another application (like Zoom or Teams) is currently using the device.</li>
            <li><strong>The Preview Window:</strong> For Video and Photo modes, you'll see a live preview from your camera. For Audio mode, you'll see an icon indicating that the microphone is ready.</li>
            <li><strong>Full-Screen Mode:</strong> Use the "Break Out" (expand) icon to make the recording view full-screen, which is especially useful on mobile devices for a better view.</li>
          </ul>
          <p><strong>To Record a Video or Audio Clip:</strong></p>
          <ul>
            <li>Click the large, red, pulsing Record Button.</li>
            <li>The recording will begin, and a red "recording" indicator will appear.</li>
            <li>You can use the Pause/Resume Button (⏸️ / ▶️) to temporarily halt and continue recording.</li>
            <li>When you're finished, click the Stop Button (⏹️).</li>
          </ul>
          <p><strong>To Take a Photo:</strong></p>
          <ul>
            <li>Frame your shot using the preview window.</li>
            <li>Click the large, blue Camera Button (📷).</li>
          </ul>
          <p>Once you stop recording or take a photo, the app will automatically save the media and move you to the next step.</p>
          <p>This tab is for reviewing your captured media and adding essential context.</p>
          <ul>
            <li><strong>Preview:</strong> Your video, photo, or audio clip will be displayed in a preview player. Make sure it's clear and captures what you intended.</li>
            <li><strong>Add a Description:</strong> This is a crucial step! In the text box, write a clear, concise description of what the media shows. This description will be saved as the "Source" for the answer.</li>
            <li><strong>Good Example:</strong> "Video of new dual-stream recycling and compost bins installed at Central Beach Park on May 15, 2024."</li>
            <li><strong>Bad Example:</strong> "bins"</li>
            <li><strong>Your Options:</strong>
              <ul>
                <li><strong>Delete & Retake:</strong> Not happy with the capture? Click this to discard it and return to the "Record" tab to try again.</li>
                <li><strong>Download:</strong> Saves a copy of the media file directly to your device for your own records.</li>
                <li><strong>Save & Assign:</strong> Confident in your media and description? Click this to proceed to the final step.</li>
              </ul>
            </li>
          </ul>
          <p>This is where you connect your captured media to a specific question in the assessment.</p>
          <ul>
            <li><strong>Select a Question:</strong> Use the dropdown menu to choose the file-upload question you want this media to answer. The list is filtered to show only relevant questions.</li>
            <li><strong>Review Description:</strong> You'll see the description you wrote in the previous step. You can still make edits here if needed.</li>
            <li><strong>Assign to Question:</strong> Click this button to finalize the process.</li>
          </ul>
          <p>Once assigned, the Recording Studio will close, and you will see your new file attached to the corresponding QuestionCard in the questionnaire, with your description serving as the verifiable source.</p>
          <h2>Best Practices for High-Quality Evidence</h2>
          <ul>
            <li><strong>Clarity is Key:</strong> Ensure your videos are stable, photos are in focus, and audio is free from excessive background noise.</li>
            <li><strong>Be Concise:</strong> A short, 15-30 second video clip is often more effective than a long one.</li>
            <li><strong>Context is Everything:</strong> Your description turns a simple photo into powerful evidence. Always explain what the viewer is seeing and why it's relevant.</li>
            <li><strong>Think Like an Auditor:</strong> Capture media that provides undeniable proof of the claim being made for a question. If a policy is posted on a sign, a clear photo of that sign is excellent evidence.</li>
          </ul>
        `
      },
       {
        title: "8. A User's Guide to the Data Collection Guide & AI Contact Research",
        content: `
          <p>The biggest challenge in any sustainability assessment isn't answering the questions—it's finding the correct, verifiable data to answer them with. The Data Collection Guide is your built-in research assistant, designed to solve exactly that problem. It provides expert-level guidance for each section and uses AI to help you find the right people to contact for the information you need.</p>
          <h2>1. Accessing the Data Collection Guide</h2>
          <p>For users with Monitor or Admin roles, the guide is always just one click away.</p>
          <ul>
            <li><strong>Location:</strong> Look for the book icon (📖) in the main sidebar on the left.</li>
            <li><strong>Action:</strong> Clicking this icon will open the "Data Collection Guide" in a large, full-screen modal window, laid over your current view.</li>
          </ul>
          <h2>2. Navigating the Guide's Content</h2>
          <p>The guide is organized to mirror the questionnaire, making it incredibly intuitive to use.</p>
          <ul>
            <li><strong>Section Navigation (Left Panel):</strong> The panel on the left side of the modal contains a list of every section in the assessment, from "Contact Information" to "Success Story."</li>
            <li><strong>Switching Topics:</strong> Simply click on any section name in the list to instantly load its specific data-gathering instructions into the main content area on the right.</li>
            <li><strong>Destination-Specific Advice:</strong> The guide is smart. All the advice, links, and search terms it provides are automatically tailored to the destination you are currently working on (e.g., "St. Petersburg").</li>
          </ul>
          <h2>3. What the Guide Tells You (For Each Section)</h2>
          <p>For every section, the guide provides a detailed, step-by-step research plan. Here's what you'll find:</p>
          <ul>
            <li><strong>"Actionable Steps":</strong> This is a numbered list of concrete actions to take. It tells you exactly where to look for the data, such as the official city website, the county's public works department, or a specific state-level agency.</li>
            <li><strong>"Keywords for Searching":</strong> The guide provides optimized search terms to use in Google or on government websites, helping you cut through the noise and find official documents and reports more quickly (e.g., "{destination} county solid waste annual report").</li>
            <li><strong>"Helpful Resources":</strong> These are direct, clickable links to authoritative national or state-level databases and tools that are essential for data collection, such as the U.S. Census Bureau, the EPA's AirNow.gov, or the MIT Living Wage Calculator.</li>
          </ul>
          <p>Think of this guide as an expert's cheat sheet. Before you spend hours searching, open the guide for the section you're working on and follow the steps provided.</p>
          <h2>4. The "Research Contacts" AI Feature: Finding the Experts</h2>
          <p>Sometimes, data isn't in a public report; you need to talk to a person. The "Research Contacts" feature is designed to find that person for you.</p>
          <p><strong>What it is:</strong> It's an AI-powered tool that acts as your virtual networking assistant. For any given section, it performs a targeted web search to identify the most relevant government departments, organizations, or individual experts in your destination who are responsible for that topic.</p>
          <p><strong>How to Use It:</strong></p>
          <ol>
            <li>Open the Data Collection Guide.</li>
            <li>Navigate to the section you need help with (e.g., "Water Management").</li>
            <li>At the top of the content area, you'll see a button labeled "Research Contacts" with an info icon (ℹ️). Click it.</li>
            <li>The button will change to a "Researching..." state while the AI performs its search. This may take a few moments.</li>
          </ol>
          <h2>5. Understanding the AI-Generated Contact Results</h2>
          <p>Once the search is complete, the results will appear directly below the button as a series of professional Contact Cards.</p>
          <p><strong>What's on the Card:</strong> Each card provides key information to help you connect with the right person or department:</p>
          <ul>
            <li>Name: The name of the organization (e.g., "City of St. Petersburg Water Resources Department") or individual.</li>
            <li>Title/Role: The specific title or role of the person or department.</li>
            <li>Website: A direct, clickable link to their official website.</li>
            <li>Email: A general contact email address, if publicly available.</li>
            <li>Phone: A general contact phone number, if publicly available.</li>
          </ul>
          <p><strong>What to Do with the Information:</strong> Use these contacts to ask for specific data points. For example, if you're looking for water consumption data, you now know to call the Water Resources Department. This saves you the time of navigating complex government directories and gets you directly to the source.</p>
          <p>By using the Data Collection Guide and its "Research Contacts" feature as your first step, you will dramatically speed up your data-gathering process, improve the accuracy and credibility of your assessment, and build a valuable network of local subject matter experts.</p>
        `
      },
      {
        title: "9. Managing Your Admin Account: The Settings Panel",
        content: `
          <p>Click your avatar to open your personal Settings panel.</p>
          <ul>
            <li><strong>Data & AI:</strong> The "Show AI-Generated Answers" toggle affects your personal view only.</li>
            <li><strong>Branding & Theme:</strong> You can upload a Custom Logo and set a Primary Color for your own UI theme.</li>
            <li><strong>API Keys:</strong> This is a crucial section for Admins. You must enter your own API keys for Mapbox and Gemini to enable the platform's advanced features.</li>
          </ul>
        `
      }
    ],
    conclusion: "Your role as an Administrator is to empower your teams while maintaining the integrity and structure of the data. By mastering these tools, you can efficiently manage a complex, multi-destination sustainability assessment program. Good luck."
  },
  [UserRole.ESGAlignment]: {
    title: "The Frameworks: Connecting Local Actions to Global Goals",
    intro: "This platform integrates three key sustainability frameworks, each serving a distinct but complementary purpose. Think of them as the 'How,' the 'Why,' and the 'What' of your sustainability journey.",
    sections: [
      {
        title: "1. The GSTC Criteria: The 'How-To' Manual for Sustainable Tourism",
        content: `
          <p><strong>What It Is:</strong> The Global Sustainable Tourism Council (GSTC) Criteria are the global baseline standards for sustainable travel and tourism. Developed with input from experts worldwide, they represent the "how-to" guide for managing a destination responsibly. The criteria are organized into four essential pillars:</p>
          <ul>
            <li>A: Sustainable Management</li>
            <li>B: Socio-economic Sustainability</li>
            <li>C: Cultural Sustainability</li>
            <li>D: Environmental Sustainability</li>
          </ul>
          <p><strong>How It's Used in the App:</strong> The entire questionnaire is structured around the GSTC Criteria. Most questions are direct adaptations or translations of a specific criterion. This ensures that your assessment is comprehensive, rigorous, and aligned with international best practices for destination management.</p>
          <p><strong>How to See It:</strong></p>
          <ul>
            <li><strong>In the Info Hub:</strong> The most direct way to explore this is in the Info Hub (grid icon in the header). The "GSTC" tab provides a full, interactive breakdown of all four sections and their criteria.</li>
            <li><strong>In the Sidebar Tooltips:</strong> When you are in the Form view, hover your mouse over any question in the left-hand sidebar. A tooltip will appear, showing you the exact GSTC Criterion that question relates to, complete with its official description.</li>
          </ul>
          <h2>Example in Action:</h2>
          <p><strong>Question q14a:</strong> "Does {Destination} have a plan to monitor and manage visitor movement and activity...?"</p>
          <p>This directly aligns with GSTC Criterion A9: Visitor management, which states that a destination must have a system to address overcrowding and protect sensitive sites. By answering "Yes" and detailing your plan, you are demonstrating direct compliance with this global standard.</p>
        `
      },
       {
        title: "2. The Human-in-the-Loop Philosophy: AI vs. Human Data",
        content: `
          <p>Understanding the data's origin is key to interpreting its value. This platform uses a "human-in-the-loop" philosophy, blending AI-powered research with essential human expertise to ensure data is both comprehensive and credible.</p>
          <h2>Data Integrity</h2>
          <p>The primary goal is to create a verified snapshot of sustainability performance. While AI can quickly gather publicly available data, only human experts—the Monitors—can provide the local context, verification, and nuanced understanding required for a truly accurate assessment. Therefore, a "human-verified" data point is always the gold standard.</p>
          <p>This ensures that the alignment with frameworks like GSTC, SDGs, and Blue Community strategies is based on data that is not just found, but confirmed.</p>
        `
      },
      {
        title: "3. The UN SDGs: The 'Why' Behind Your Actions",
        content: `
          <p><strong>What They Are:</strong> The 17 UN Sustainable Development Goals (SDGs) are the world's shared plan to end poverty, protect the planet, and ensure prosperity for all by 2030. They are the "why"—the high-level global objectives that unite nations, businesses, and communities.</p>
          <p><strong>How They're Used in the App:</strong> The SDGs act as a powerful lens for analysis and communication. While the GSTC provides the management framework, the SDGs show the impact of your actions on a global scale. In the app, each relevant question is mapped to one or more SDGs, allowing your performance to be visualized in terms of its contribution to these universal goals.</p>
          <p><strong>How to See It:</strong></p>
          <ul>
            <li><strong>In the Dashboards:</strong> The primary place you'll see this is in the Dashboard and Stakeholder Dashboard views. Within each section, the "AI Analysis" card includes a colorful "SDG Alignment Progress" visualization. This chart calculates your positive answers for all questions related to a specific SDG, showing you at a glance how your efforts in, for example, "Water Management" are contributing to SDG 6: Clean Water and Sanitation.</li>
            <li><strong>In the Info Hub:</strong> The "UN SDGs" tab provides a beautiful, interactive grid of all 17 goals. Clicking any goal opens a modal with its official description and specific targets.</li>
          </ul>
          <h2>Example in Action:</h2>
          <p><strong>Question q71a:</strong> "What is the percentage of sewage from {Destination} receiving treatment?"</p>
          <p>A high percentage here is a positive indicator for both SDG 6: Clean Water and Sanitation (by ensuring clean water) and SDG 14: Life Below Water (by preventing pollution of marine ecosystems). The dashboard reflects this positive contribution in the progress bars for those goals.</p>
        `
      },
      {
        title: "4. A Deep Dive: The 12 Blue Community Strategies",
        content: `
          <p>Here is a detailed breakdown of each Blue Community strategy and how it connects directly to the questions within the assessment.</p>
          <h2>1. Improve Building Design</h2>
          <p><strong>Importance:</strong> For coastal communities, this means building resiliently to withstand hurricanes, flooding, and sea-level rise, while also minimizing the environmental footprint of construction.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Sustainable Construction</li>
            <li>Questions:
              <ul>
                <li>q84a: (Environmental Impact Assessment) - Ensures that the environmental effects of new construction on sensitive coastal zones are considered.</li>
                <li>q86a: (Disaster Reduction Standards) - Directly measures whether buildings are designed to withstand coastal-specific hazards like hurricanes and flooding.</li>
              </ul>
            </li>
          </ul>
          <h2>2. Promote Mass Transportation</h2>
          <p><strong>Importance:</strong> Reducing vehicle traffic in coastal areas helps lower carbon emissions, improves air quality, and, crucially, reduces polluted runoff from roads that can harm marine ecosystems.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Transportation, Climate & Air Quality</li>
            <li>Questions:
              <ul>
                <li>q89a: (Mass Transit Use) - Measures the success of public transit systems.</li>
                <li>q90a, q91a, q92a: (Bike/Pedestrian Trails) - Measures the availability of low-impact alternatives to cars.</li>
                <li>q120a: (Policies for Mass Transit) - Assesses if there is a formal strategy to encourage transit use.</li>
              </ul>
            </li>
          </ul>
          <h2>3. Reduce Energy Use</h2>
          <p><strong>Importance:</strong> High energy consumption contributes to climate change, which is the root cause of sea-level rise and ocean acidification—two of the greatest threats to coastal destinations.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Energy Management</li>
            <li>Questions:
              <ul>
                <li>q60a: (Total Energy Consumption) - The baseline metric for the destination's energy footprint.</li>
                <li>q61a: (Renewable Energy) - Measures the shift away from fossil fuels.</li>
                <li>q62a: (GHG Emissions) - Directly tracks the output of climate-warming gases.</li>
              </ul>
            </li>
          </ul>
          <h2>4. Water Conservation</h2>
          <p><strong>Importance:</strong> Coastal aquifers are highly susceptible to saltwater intrusion if over-drained. Conserving freshwater is essential for the long-term viability of the community.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Water Management</li>
            <li>Questions:
              <ul>
                <li>q64a & q69a: (Freshwater Consumption) - Key metrics for understanding water demand.</li>
                <li>q65a: (Water Reclamation) - Measures efforts to reuse water and reduce strain on freshwater sources.</li>
                <li>q129a: (Aquifer Protection Policy) - Checks for a formal plan to prevent depletion of community water supplies.</li>
              </ul>
            </li>
          </ul>
          <h2>5. Improve Waste & Wastewater Management</h2>
          <p><strong>Importance:</strong> This is one of the most direct impacts on marine health. Untreated wastewater and poorly managed solid waste lead directly to ocean pollution, harming coral reefs, marine life, and human health.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Waste & Wastewater Management</li>
            <li>Questions:
              <ul>
                <li>q71a & q72a: (Sewage Treatment) - Directly measure the effectiveness of wastewater treatment before it enters the environment.</li>
                <li>q73a, q74a, q75a: (Waste Volumes) - Track the entire lifecycle of solid waste, from production to recycling and landfill.</li>
              </ul>
            </li>
          </ul>
          <h2>6. Reduce Use of Plastic</h2>
          <p><strong>Importance:</strong> Plastic pollution is a global crisis for marine ecosystems. It entangles wildlife, breaks down into microplastics, and pollutes beaches.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Waste Reduction (Plastics)</li>
            <li>Questions: This entire section, q96a (Bags), q97a (Straws), and q98a (Lids), is a direct measurement of the destination's progress in implementing this core Blue Community strategy.</li>
          </ul>
          <h2>7. Promote Local, Organic, or Hydroponic Food</h2>
          <p><strong>Importance:</strong> Sourcing food locally reduces transportation emissions ("food miles"). Promoting organic farming is especially critical for coastal areas, as it reduces the use of chemical fertilizers that run off into waterways and cause harmful algal blooms.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Local Food Sourcing, Environmental Protection</li>
            <li>Questions:
              <ul>
                <li>q100a: (Local Sourcing Programs) & q102a: (Farmers Markets) - Measure the strength of the local food system.</li>
                <li>q101a: (Composting) - A key part of a sustainable food cycle that reduces landfill waste.</li>
                <li>q131a: (Fertilizer Reduction Program) - Directly addresses the problem of nutrient pollution from agriculture.</li>
              </ul>
            </li>
          </ul>
          <h2>8. Promote Sustainable Seafood</h2>
          <p><strong>Importance:</strong> Coastal economies often depend on fishing. This strategy ensures that seafood is sourced in a way that protects local fish populations from overfishing and doesn't damage marine habitats.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Seafood Sourcing</li>
            <li>Questions: The entire section (q104a, q105a, q106a) is dedicated to tracking whether seafood is caught locally and how this is communicated, which are key indicators of a sustainable seafood program.</li>
          </ul>
          <h2>9. Protect Coastal Habitat & Cultural Heritage</h2>
          <p><strong>Importance:</strong> This strategy focuses on preserving the natural and cultural assets that make a coastal destination unique—from its mangroves, coral reefs, and dunes to its historic fishing villages and maritime traditions.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Habitat & Species Protection, Land Use & Biodiversity, Cultural Heritage</li>
            <li>Questions:
              <ul>
                <li>q108a: (Habitat Protection Programs) - Directly asks about efforts to protect coastal ecosystems.</li>
                <li>q109a & q132a: (Endangered Species Protection) - Measures protection for vulnerable marine and coastal wildlife.</li>
                <li>q51a: (Cultural Asset Conservation) & q54a: (Community Access to Sites) - Ensure the cultural fabric of the coastal community is preserved.</li>
              </ul>
            </li>
          </ul>
          <h2>10. Clean Marina Initiative</h2>
          <p><strong>Importance:</strong> Marinas can be concentrated sources of pollution from fuel spills, sewage discharge, and boat maintenance. The Clean Marina program provides a framework for best practices to minimize this impact.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Marinas</li>
            <li>Questions: q113a & q114a: These questions directly ask for the number of marinas and, crucially, how many are certified under a "Clean Marina" program.</li>
          </ul>
          <h2>11. Education</h2>
          <p><strong>Importance:</strong> Long-term sustainability depends on the behavior of both residents and visitors. Educational programs are essential for building a community-wide culture of environmental stewardship.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Section: Education & Awareness</li>
            <li>Questions:
              <ul>
                <li>q116a: (Number of People Reached) - Measures the scale and impact of educational outreach.</li>
                <li>q117a: (Top Education Groups) - Identifies the key organizations leading these efforts in the community.</li>
              </ul>
            </li>
          </ul>
          <h2>12. Planning, Policy, and Management</h2>
          <p><strong>Importance:</strong> This is the foundational strategy. Without official plans, policies, and a dedicated management body, all other efforts lack structure and authority.</p>
          <p><strong>Alignment in the Assessment:</strong></p>
          <ul>
            <li>Sections: Governance & Planning, Environmental Protection</li>
            <li>Questions:
              <ul>
                <li>q14a: (Visitor Management Plan) - Essential for managing tourism pressure on coastal resources.</li>
                <li>q77a: (Land Use Planning) - Governs how the sensitive coastal zone is developed.</li>
                <li>q127a: (Ecosystem Protection Policy) - The formal policy that enables habitat protection.</li>
              </ul>
            </li>
          </ul>
        `
      }
    ],
    conclusion: "In summary, this three-tiered alignment transforms the assessment from a simple checklist into a powerful strategic tool. It allows you to: Manage your destination according to the globally accepted GSTC framework. Measure and communicate your impact against the universal UN SDGs. Implement specific, context-relevant actions inspired by the Blue Community strategies."
  }
};