# Lantern Market · Appendix A

The submission ZIP contains the report PDF and this study folder. The same study materials are in the [GitHub repository](https://github.com/dreamcore77/lantern-market/tree/main/study). The student ID is omitted from the GitHub copy. The submission works without a GitHub account.

## Check the archived run

Start PowerShell at the repository root or next to the extracted PDF. Run `cd study` once. All commands below start in this directory.

Python 3.12 and its standard library are sufficient for the four checks. The archived maps and CSVs are in `source/evidence/`.

```powershell
python audit.py source/evidence
python analyse.py source/evidence
python geometry.py source/evidence
python extra.py source/evidence
```

| Report result | How to check it |
| --- | --- |
| Table 3-2 | `geometry.py` compares four and eight directions over 13,135 common starts. The means are 25.31 and 21.47 in darkness, 26.47 and 22.68 in light. |
| Tables 5-3 and 5-4 | `audit.py` groups 4,800 replays into 800 setups. In darkness the Keeper averages 27.15 HP against BFS, with 406 survivors. |
| Table 5-6 | `analyse.py` reads 8,000 planning batches. The three-request A* median is 878.55 µs. The one-request BFS and greedy medians differ by 17.85 µs. Their median paired difference is 14.40 µs. These are batch comparisons. |
| Tables 5-7 and 5-8 | `extra.py` separates replay pairs by route change and time in shelter. The 24 longer-route pairs with no shelter time gained 20.83 HP on average. |
| Table 5-9 and Appendix B | `audit.py` checks the fixed-goal counts against grid-comparison.csv and the contact intervals against contact.csv. |

## Rerun the Java experiments

The self-contained Git bundle preserves the measured Java project in a single commit. Run the clone command once with Git installed. It creates `game/` locally. The expected commit is `09571ad543bdee9687881f3cc2c0bbfda6e739e3`. The top-level desktop project on GitHub contains the same game and tests at [7653aa2](https://github.com/dreamcore77/lantern-market/tree/7653aa227de5ca24381db87d88773f149beaa452/desktop).

Use JDK 25 and Maven 3.9 with access to the dependencies declared in pom.xml.

```powershell
git clone -b main desktop.bundle game
git -C game rev-parse HEAD
cd game
mvn test "-Dstudy=true"
cd ..
python audit.py game/target
python analyse.py game/target
python geometry.py game/target
python extra.py game/target
```

The study run skips the optional display and database tests. To include all 19 original tests, run the following command from `game/` on Windows with JavaFX, a local MySQL installation and LANTERN_JDBC_URL unset. The MySQL test uses its own temporary directory.

```powershell
mvn test "-Dstudy=true" "-Drender.test=true" "-Dillustrate=true" "-Dmysql.test=true"
```

The original full run is recorded in test-results.txt. The Java tests write to game/target. They leave the archived data and report tables unchanged. Timings vary with machine load.

## Recreate Figure 4-6

The original capture stood too close to the lantern. A separate JavaFX test positions the camera behind the Keeper and checks the failed interaction. It removes random pickups and puts one Emberleaf at a fixed location for the guide. It uses the original game renderer and leaves the measured snapshot unchanged. Run from `study/` with a Windows desktop and the Java requirements above.

```powershell
git clone -b main desktop.bundle capture
Copy-Item -LiteralPath figures/LanternCaptureTest.java -Destination capture/src/test/java/market/
cd capture
mvn test "-Dtest=LanternCaptureTest"
cd ..
```

The new capture is `capture/target/noCharm.png`. The submitted version is in `source/images/noCharm.png`. The PDF displays larger views of selected controls through clipping windows. The full screenshots are included.

## Rebuild the report

The editable text is in source/chapters. The main file is source/main.tex and the class is source/wzuthesis-en.cls. With Tectonic on PATH, Times New Roman, Consolas, Python 3.12, pypdf and pdfplumber installed on Windows, run

```powershell
python source/build_offline.py
python check_pdf.py
```

The output is source/main.pdf. Check source/main.log for WZUOVERFLOW and overfull boxes. The prebuilt figures are included. Optional figure regeneration uses ReportLab and Windows Arial.

```powershell
python plot_routes.py source/evidence
python diagrams.py source/evidence
python hud_details.py
```

The navigation checks use nav.json. Update it if you change the page order. SHA256SUMS.txt lists the shipped files in this folder. Run integrity checks before rebuilding figures or editing files.
