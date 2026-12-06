# 7. Latitude and Longitude: Distance Calculations
brief: Using the earth's circumference to find distances along meridians, along the equator and along parallels — and the radius and length of any parallel.
source: Course outline weeks 7–8. Background on parallels and meridians is in [GRY 111 topic 2](#/s/GRY111/2). Worked past questions from GRY 104, 2016/17.
outcomes:
- find the distance between two places on the same meridian or on the equator
- find the radius and length of a parallel of latitude
- find the distance between two places on the same parallel
- handle degrees and minutes, and places in opposite hemispheres

## The basic idea
Every **meridian** (with its opposite) and the **equator** are **great circles**, whose circumference is the full circumference of the earth:

tex: 2\pi R = 40\,000 \text{ km} \quad (R \approx 6\,370 \text{ km})

The examiners usually tell you to "take 2πR = 40,000 km". A distance along a great circle is simply the **fraction of 360°** that the angle covers:

tex: d = \frac{\theta}{360°} \times 2\pi R

So **1° of latitude ≈ 111.1 km** (40,000 ÷ 360) everywhere, and 1° of longitude ≈ 111.1 km **at the equator only**.

**Angular difference:** if both places are on the **same side** (both N, or both E), **subtract**; if they are on **opposite sides** (one N and one S; one E and one W), **add**. Minutes convert as 60′ = 1°, so 23°30′ = 23.5°.

## Along a meridian or the equator
eg: GRY 104 (2016/17) Q3(a)
q: Two places lie on the same meridian and have latitudes of 15°N and 36°N. Find their distance apart measured along the meridian. (Take 2πR = 4 × 10⁴ km.)
a: Both are north, so the difference in latitude is 36° − 15° = 21°.

$d = \frac{21}{360} \times 40\,000 = 2\,333.3$ km.

**Answer: about 2,333 km.**
end

eg: GRY 104 (2016/17) Q5(a)
q: Two places lie on the equator and have longitudes of 92°E and 57°E. Find their distance apart measured along the equator. (2πR = 40,000 km)
a: Both are east: 92° − 57° = 35°.

$d = \frac{35}{360} \times 40\,000 = 3\,888.9$ km — **about 3,889 km**.
end

eg: Opposite hemispheres
q: Find the distance along the meridian between A (6°N) and B (4°S).
a: Opposite sides of the equator, so add: 6° + 4° = 10°. $d = \frac{10}{360} \times 40\,000 = 1\,111.1$ km.
end

## The radius and length of a parallel
Parallels get smaller towards the poles. If R is the earth's (or a globe's) radius, the radius r of the parallel at latitude φ is

tex: r = R\cos\phi

because R, r and the earth's axis form a right-angled triangle in which the angle at the centre between R and the equatorial plane is φ. The **length (circumference) of the parallel** is therefore

tex: L = 2\pi R\cos\phi = 40\,000 \cos\phi \text{ km}

eg: GRY 104 (2016/17) Q2(b)
q: Find the length of the Tropic of Capricorn (latitude 23°30′S). (Take 2πR = 40,000 km.)
a: 23°30′ = 23.5°. $\cos 23.5° = 0.9171$.

$L = 40\,000 \times 0.9171 = 36\,682$ km. **About 36,682 km.**
end

eg: GRY 104 (2016/17) Q4(a)
q: On a geographical globe of radius 18 cm, find the radius of the circle formed by the parallel of latitude 56°S.
a: $r = R\cos\phi = 18 \times \cos 56° = 18 \times 0.5592 = 10.07$ cm.

**About 10.1 cm.** (The hemisphere does not matter — 56°S gives the same circle size as 56°N.)
end

## Along a parallel
Between two places on the **same parallel**, take the fraction of that parallel's length:

tex: d = \frac{\Delta\lambda}{360°} \times 2\pi R\cos\phi

where Δλ is the difference in longitude.

eg: Along the 60th parallel
q: Two towns on latitude 60°N are at longitudes 20°E and 40°E. How far apart are they along the parallel? (2πR = 40,000 km)
a: Δλ = 40° − 20° = 20°; cos 60° = 0.5.

$d = \frac{20}{360} \times 40\,000 \times 0.5 = 1\,111.1$ km.

(Notice: at 60° a degree of longitude is only half as long as at the equator — about 55.6 km.)
end

key: Distances **along a parallel** are *not* the shortest route between two points (except on the equator). The shortest route is the **great-circle** distance.

## @exam
Write down the formula, the angular difference (with a word on same/opposite side), the substitution and the answer with units. The examiners give 2πR = 40,000 — use it rather than your own value of R.

- Forgetting to convert minutes: 23°30′ is 23.5°, not 23.3°.
- Using cos for a meridian distance — distances along meridians need no cosine.
- Subtracting when the places are in opposite hemispheres.

## @formulas
Great-circle arc (meridian, equator) :: d = \frac{\theta}{360°}\times 2\pi R :: θ = difference in latitude (or longitude on the equator)
Radius of a parallel :: r = R\cos\phi
Length of a parallel :: L = 2\pi R\cos\phi
Distance along a parallel :: d = \frac{\Delta\lambda}{360°}\times 2\pi R\cos\phi
One degree of latitude :: \frac{40\,000}{360} \approx 111.1 \text{ km}

## @quiz
Q: Taking 2πR = 40,000 km, one degree of latitude is about
- 11.1 km
+ 111.1 km
- 1,111 km
- 69 km
why: 40,000 ÷ 360 = 111.1 km per degree along any meridian.

Q: Two places on the same meridian are at 15°N and 36°N. Their distance apart is about
- 5,667 km
+ 2,333 km
- 1,667 km
- 4,000 km
why: Same hemisphere, so subtract: 21°. d = 21/360 × 40,000 = 2,333 km.
calc: d = \frac{21}{360}\times 40\,000 = 2\,333.3

Q: Places at 6°N and 4°S on the same meridian are separated by
- 2°
+ 10°
- 24°
- 6°
why: They are on opposite sides of the equator, so add: 6° + 4° = 10° (about 1,111 km).

Q: The radius of the parallel at latitude φ on a globe of radius R is
- R sin φ
+ R cos φ
- R tan φ
- R / cos φ
why: The parallel's radius shrinks with latitude as cos φ: equal to R at the equator (cos 0° = 1) and zero at the poles (cos 90° = 0).

Q: The length of the Tropic of Capricorn (23°30′S), taking 2πR = 40,000 km, is about
- 40,000 km
+ 36,682 km
- 15,950 km
- 2,611 km
why: L = 40,000 × cos 23.5° = 40,000 × 0.9171 ≈ 36,682 km.
calc: 40\,000\times\cos 23.5° \approx 36\,682

Q: On a globe of radius 18 cm, the radius of the parallel 56°S is about
- 14.9 cm
+ 10.1 cm
- 5.0 cm
- 18 cm
why: r = 18 cos 56° = 18 × 0.5592 ≈ 10.07 cm.
calc: r = 18\cos 56° \approx 10.07

Q: Two places on the equator at 92°E and 57°E are about how far apart?
- 16,556 km
+ 3,889 km
- 1,944 km
- 35 km
why: 92° − 57° = 35°; 35/360 × 40,000 ≈ 3,889 km.

Q: At latitude 60°, the length of one degree of longitude is about
- 111.1 km
+ 55.6 km
- 96.2 km
- 0 km
why: 111.1 × cos 60° = 111.1 × 0.5 ≈ 55.6 km.

Q: 23°30′ expressed in degrees is
- 23.3°
+ 23.5°
- 23.30°
- 24.0°
why: 30′ is 30/60 of a degree = 0.5°.

T: (a) Find the length of the Tropic of Capricorn (latitude 23°30′S), taking 2πR = 40,000 km. (b) Two places lie on the same meridian at latitudes 15°N and 36°N. Find their distance apart along the meridian (2πR = 4 × 10⁴ km).
marks: 10
src: Past exam · GRY 104, 2016/17, Q2(b) and Q3(a)
A: **(a)** 23°30′ = 23.5°. Length of a parallel $L = 2\pi R\cos\phi = 40\,000 \times \cos 23.5° = 40\,000 \times 0.9171 \approx 36\,682$ km.

**(b)** Both places are north, so the difference in latitude is 36° − 15° = 21°. Distance along the meridian $= \frac{21}{360}\times 40\,000 \approx 2\,333$ km.

T: (a) On a geographical globe of radius 18 cm, find the radius of the circle formed by the parallel of latitude 56°S. (b) Two places lie on the equator at longitudes 92°E and 57°E. Find their distance apart along the equator (2πR = 40,000 km).
marks: 10
src: Past exam · GRY 104, 2016/17, Q4(a) and Q5(a)
A: **(a)** $r = R\cos\phi = 18 \times \cos 56° = 18 \times 0.5592 \approx 10.07$ cm.

**(b)** Both are east, so Δλ = 92° − 57° = 35°. On the equator (a great circle), $d = \frac{35}{360}\times 40\,000 \approx 3\,889$ km.

# 8. Longitude and Time
brief: Turning differences of longitude into differences of time and back again — local time, the "east ahead, west behind" rule, standard time and the date line.
source: Course outline weeks 7–8; the background is in [GRY 111 topic 3](#/s/GRY111/3). Worked past questions from GRY 104, 2016/17.
outcomes:
- convert a difference of longitude into a difference of time, and vice versa
- find the local time at one place given the time at another
- explain why latitude does not affect time differences

## The rule
The earth rotates 360° in 24 hours, so:

tex: 360° = 24 \text{ h} \;\Rightarrow\; 15° = 1 \text{ h} \;\Rightarrow\; 1° = 4 \text{ min} \;\Rightarrow\; 1' = 4 \text{ s}

**Difference in longitude:** same side of Greenwich (both E or both W) → **subtract**; opposite sides (one E, one W) → **add**. (If the sum exceeds 180°, the shorter way round is 360° minus the sum.)

**Direction:** the earth turns towards the east, so places **east are ahead** in time and places **west are behind**. Going east, **add** time; going west, **subtract**.

key: Time difference depends **only on longitude**. Latitude is irrelevant — two places on the same meridian have the same local time whatever their latitudes.

## Worked examples
eg: GRY 104 (2016/17) Q1(ix)(a)
q: What is the difference in local time between two places on latitude 55°N located at longitudes 8°E and 18°W?
a: Opposite sides of Greenwich, so add: 8° + 18° = 26°.

Time difference = 26 × 4 min = 104 min = **1 hour 44 minutes**, the place at 8°E being ahead. (The latitude, 55°N, plays no part.)
end

eg: GRY 104 (2016/17) Q4(b)
q: The longitudes of Addis Ababa (Ethiopia) and Banjul (Gambia) are 39°E and 17°W. Find the difference in (a) longitude (b) time.
a: (a) Opposite sides: 39° + 17° = **56°**.

(b) 56 × 4 min = 224 min = **3 hours 44 minutes**. Addis Ababa, being east, is ahead: when it is 12:00 noon in Banjul, it is 3:44 p.m. in Addis Ababa.
end

eg: Finding local time
q: When it is 10:00 a.m. at Greenwich (0°), what is the local time at (a) 75°W (b) 45°E (c) Lagos (about 3°24′E)?
a: (a) 75 ÷ 15 = 5 h behind: **5:00 a.m.**

(b) 45 ÷ 15 = 3 h ahead: **1:00 p.m.**

(c) 3°24′ = 3.4°; 3.4 × 4 min = 13.6 min ≈ 13 min 36 s ahead: **about 10:13:36 a.m.** (Nigeria's standard time, WAT, is a full hour ahead — 11:00 a.m. — because it uses the 15°E meridian.)
end

eg: Finding longitude from time
q: A ship's chronometer shows 12:00 noon Greenwich time when the local time on board is 8:20 a.m. What is the ship's longitude?
a: Local time is behind Greenwich by 3 h 40 min = 220 min, so the ship is west.

220 ÷ 4 = 55°. **Longitude 55°W.**
end

## Standard time and the date line
Countries adopt the local time of a chosen meridian as **standard time**; the world has 24 **time zones** about 15° wide, counted from Greenwich Mean Time (GMT). Nigeria uses **West Africa Time = GMT + 1**. Large countries span several zones (the USA has four in its mainland).

At the **International Date Line** (about 180°) the date changes: crossing westward you add a day; crossing eastward you repeat a day.

## @formulas
Rotation rate :: 15° = 1\text{ h};\; 1° = 4\text{ min};\; 1' = 4\text{ s}
Time difference :: \Delta t = \Delta\lambda \times 4 \text{ min} :: Δλ in degrees
Longitude from time :: \Delta\lambda = \frac{\Delta t \text{ (min)}}{4}

## @quiz
Q: One degree of longitude corresponds to a time difference of
- 1 minute
+ 4 minutes
- 15 minutes
- 1 hour
why: 24 h × 60 = 1,440 min for 360°, so 1° = 4 min.

Q: The difference in local time between places at 8°E and 18°W is
- 40 minutes
+ 1 hour 44 minutes
- 2 hours 10 minutes
- 26 minutes
why: Opposite sides: 8 + 18 = 26°; 26 × 4 = 104 min = 1 h 44 min.
calc: 26\times4 = 104 \text{ min}

Q: In the question above, the fact that both places are on latitude 55°N
+ makes no difference to the answer
- doubles the time difference
- must be multiplied by cos 55°
- means the places have the same time
why: Time differences depend only on longitude. The latitude is a distractor.

Q: Addis Ababa (39°E) and Banjul (17°W) differ in time by
- 1 h 28 min
+ 3 h 44 min
- 5 h 36 min
- 56 min
why: 39 + 17 = 56°; 56 × 4 = 224 min = 3 h 44 min.

Q: When it is noon at Greenwich, the local time at 45°W is
+ 9:00 a.m.
- 3:00 p.m.
- 11:15 a.m.
- 9:00 p.m.
why: 45 ÷ 15 = 3 hours; west is behind, so 12:00 − 3 h = 9:00 a.m.

Q: A place where local time is 3:00 p.m. when Greenwich is at noon lies at
- 45°W
+ 45°E
- 30°E
- 15°E
why: It is 3 hours ahead, so east; 3 × 15 = 45°E.

Q: Places east of Greenwich have local times that are
+ ahead of Greenwich
- behind Greenwich
- the same as Greenwich
- ahead only in summer
why: The earth rotates towards the east, so eastern places see the sun first.

Q: West Africa Time, used in Nigeria, is
- GMT − 1
- GMT
+ GMT + 1
- GMT + 2
why: It is the local time of the 15°E meridian, one hour ahead of Greenwich.

T: (a) What is the difference in the local time between two places on latitude 55°N if they are located at longitudes 8°E and 18°W respectively? (b) The longitudes of Addis Ababa and Banjul are 39°E and 17°W. Find the difference in longitude and time.
marks: 8
src: Past exam · GRY 104, 2016/17, Q1(ix)(a) and Q4(b)
A: **(a)** The places are on opposite sides of the Greenwich meridian, so the difference in longitude is 8° + 18° = 26°. Time difference = 26 × 4 min = 104 min = **1 h 44 min**; the place at 8°E is ahead. Latitude does not affect the answer.

**(b)** Difference in longitude = 39° + 17° = **56°**. Difference in time = 56 × 4 = 224 min = **3 h 44 min**, Addis Ababa being ahead of Banjul.

# 9. Coordinates, Referencing Systems and Levels of Measurement
brief: Locating places with geographic coordinates, decimal degrees, grid references and UTM — and classifying geographical data, from nominal to ratio scales.
source: Course outline weeks 9 and 11. Written from standard texts (Lucey; Gupta and Gupta).
outcomes:
- convert between degrees–minutes–seconds and decimal degrees
- give four- and six-figure grid references
- describe the UTM system
- classify data and identify nominal, ordinal, interval and ratio scales

## Geographic coordinates
The **geographic coordinate system** locates any point by **latitude** (north–south) and **longitude** (east–west), e.g. Lagos ≈ 6°27′N, 3°24′E. Angles are written in **degrees, minutes and seconds** (DMS): 1° = 60′, 1′ = 60″.

Computers and GPS often use **decimal degrees (DD)**, with north and east positive, south and west negative.

tex: DD = D + \frac{M}{60} + \frac{S}{3600}

eg: DMS and decimal degrees
q: (a) Convert 6°27′N, 3°24′E to decimal degrees. (b) Convert 6.524° to DMS.
a: (a) $6 + \frac{27}{60} = 6.45°$; $3 + \frac{24}{60} = 3.40°$. So **(6.45, 3.40)**.

(b) 0.524 × 60 = 31.44′ → 31′; 0.44 × 60 = 26.4″. So **6°31′26″**.
end

## Rectangular coordinates and grid references
A **rectangular (Cartesian) coordinate system** locates points by distance east (x, **easting**) and north (y, **northing**) of an origin. Topographic maps carry a **grid** of numbered lines for this purpose.

- **Eastings** are the vertical lines, numbered from west to east; **northings** are the horizontal lines, numbered from south to north.
- Always give the **easting first, then the northing** — "along the corridor, then up the stairs".
- A **four-figure grid reference** identifies a whole grid square by the lines at its **south-west corner**, e.g. 4527.
- A **six-figure grid reference** pinpoints a spot within the square by estimating tenths, e.g. 453276 (on a 1:50,000 map, to the nearest 100 m).

## Projected referencing systems: UTM
The **Universal Transverse Mercator (UTM)** system divides the world into **60 zones, each 6° of longitude wide**, numbered eastward from 180°. Within each zone, positions are given in **metres** east and north. Nigeria falls in UTM zones **31, 32 and 33** (Lagos is in zone 31N). Maps also specify a **datum** — the model of the earth's shape used; Nigerian maps traditionally use the **Minna datum**, while GPS uses **WGS 84**.

## Categories of data
- **Qualitative (categorical)** data describe qualities or categories — land-use type, soil colour, religion.
- **Quantitative (numerical)** data are measured or counted — rainfall, population, distance. They are either discrete or continuous.
- **Discrete** quantitative data take separate values, usually counts (number of villages).
- **Continuous** quantitative data can take any value in a range (temperature, height).
- **Primary data** are collected first-hand (fieldwork, questionnaires, measurement); **secondary data** come from existing sources (census reports, maps, records).
- **Spatial data** describe *where* (coordinates, boundaries); **attribute data** describe *what* is there.

## Levels (scales) of measurement
Stevens (1946) identified four levels, from the least to the most informative:

table: Levels of measurement
| Level | What it allows | Geographical examples | Suitable average |
|---|---|---|---|
| Nominal | names or categories only; no order | land-use type, soil type, ethnic group, LGA name | mode |
| Ordinal | categories in rank order, but unequal or unknown intervals | settlement hierarchy (hamlet < village < town), stream order, ranking of cities | median |
| Interval | equal intervals but **no true zero** | temperature in °C or °F, calendar years | mean |
| Ratio | equal intervals **and a true zero**, so ratios are meaningful | rainfall (mm), distance, population, income, area | mean (all statistics) |

key: 40°C is not "twice as hot" as 20°C, because 0°C is not an absence of heat — that is why °C is **interval**. But 40 mm of rain *is* twice 20 mm, because 0 mm means no rain — rainfall is **ratio**.

## @exam
Expect short questions: convert coordinates, give a grid reference, or classify variables by level of measurement with reasons.

- Giving the northing before the easting in grid references.
- Calling temperature in °C a ratio variable — it has no true zero.

## @formulas
DMS to decimal degrees :: DD = D + \frac{M}{60} + \frac{S}{3600}

## @quiz
Q: 6°27′ in decimal degrees is
- 6.27°
+ 6.45°
- 6.72°
- 6.4527°
why: 27′ = 27/60 = 0.45°, so 6.45°.

Q: In decimal degrees, a place at 30°S, 60°W is written
- (30, 60)
- (30, −60)
+ (−30, −60)
- (−30, 60)
why: South and west are negative in decimal-degree notation.

Q: In a grid reference, the first figures given are the
+ eastings
- northings
- latitudes
- bearings
why: Eastings (read along the bottom of the map) come first, then northings — "along the corridor, then up the stairs".

Q: A four-figure grid reference identifies
- an exact point to the nearest metre
+ a grid square, by the lines at its south-west corner
- a line of latitude
- a contour value
why: A four-figure reference names a whole square; a six-figure reference locates a point within it.

Q: The UTM system divides the earth into zones each
- 15° wide
+ 6° wide
- 1° wide
- 30° wide
why: There are 60 UTM zones of 6° longitude each (60 × 6 = 360).

Q: Soil type (laterite, clay, sandy) is measured on which scale?
+ nominal
- ordinal
- interval
- ratio
why: Soil types are named categories with no natural order.

Q: Ranking towns as hamlet, village, town and city uses which scale?
- nominal
+ ordinal
- interval
- ratio
why: The categories have an order (rank), but the gaps between them are not equal measured amounts.

Q: Temperature in degrees Celsius is an example of
- nominal data
- ordinal data
+ interval data
- ratio data
why: It has equal intervals but no true zero (0°C is not "no heat"), so ratios like "twice as hot" are meaningless.

Q: Annual rainfall in millimetres is measured on a
- nominal scale
- ordinal scale
- interval scale
+ ratio scale
why: It has equal intervals and a true zero (0 mm = no rain), so 1,500 mm really is twice 750 mm.

Q: Population counts of LGAs taken from the census office are
- primary, continuous data
+ secondary, discrete data
- primary, nominal data
- secondary, interval data
why: They come from an existing source (secondary) and are whole-number counts (discrete). On the measurement scale they are ratio data.

T: Explain the four levels of measurement, giving a geographical example of each.
marks: 8
A: **Nominal** — data are names or categories with no order; only counting and the mode are possible. E.g. land-use type (residential, commercial, industrial), soil type.

**Ordinal** — categories can be ranked, but the intervals between ranks are unequal or unknown; the median can be used. E.g. settlement hierarchy (hamlet, village, town, city), stream order.

**Interval** — equal intervals between values but no true zero, so differences are meaningful but ratios are not; the mean can be used. E.g. temperature in °C.

**Ratio** — equal intervals and a true zero, so ratios are meaningful and all statistics can be used. E.g. rainfall in mm, distance in km, population.

# 10. Trigonometry, Pythagoras and Bearing Problems
brief: Sine, cosine and tangent in right-angled triangles, the sine and cosine rules for any triangle, and how to solve the bearing-and-distance problems that dominate the exam.
source: Course outline week 12 and the drive's "Exam questions involving bearings and trigonometry rules" (with answers). Worked past questions from GRY 104, 2016/17.
outcomes:
- use Pythagoras' theorem and the trigonometric ratios in right-angled triangles
- apply the sine rule and the cosine rule
- set up and solve bearing problems by drawing north lines and finding interior angles

## Right-angled triangles
In a right-angled triangle, the longest side (opposite the right angle) is the **hypotenuse**.

**Pythagoras' theorem:**

tex: c^2 = a^2 + b^2

**Trigonometric ratios** (SOH CAH TOA), for an angle θ:

tex: \sin\theta = \frac{\text{opposite}}{\text{hypotenuse}} \quad \cos\theta = \frac{\text{adjacent}}{\text{hypotenuse}} \quad \tan\theta = \frac{\text{opposite}}{\text{adjacent}}

table: Special angles
| θ | sin θ | cos θ | tan θ |
|---|---|---|---|
| 0° | 0 | 1 | 0 |
| 30° | 0.5 | 0.8660 | 0.5774 |
| 45° | 0.7071 | 0.7071 | 1 |
| 60° | 0.8660 | 0.5 | 1.7321 |
| 90° | 1 | 0 | undefined |

eg: GRY 104 (2016/17) Q1(vii)
q: Triangle PQR is right-angled at Q; |PQ| = 3a cm and |QR| = 4a cm. Determine |PR| in terms of a.
a: PR is the hypotenuse (opposite the right angle at Q).

$PR^2 = (3a)^2 + (4a)^2 = 9a^2 + 16a^2 = 25a^2$, so **PR = 5a cm**. (A 3–4–5 triangle.)
end

## Any triangle: the sine and cosine rules
For a triangle with sides a, b, c opposite angles A, B, C:

**Sine rule** — use when you know a side and its opposite angle:

tex: \frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}

**Cosine rule** — use when you know two sides and the angle between them, or all three sides:

tex: a^2 = b^2 + c^2 - 2bc\cos A

tex: \cos A = \frac{b^2 + c^2 - a^2}{2bc}

**Area:** $\frac{1}{2}ab\sin C$.

## Solving bearing problems
steps:
- Draw a sketch and put a **north line at every point**.
- Mark the given bearings (clockwise from each north line) and distances.
- Work out the **interior angles** of the triangle using: angles on a straight line = 180°; angles at a point = 360°; **co-interior (allied) angles between parallel north lines add to 180°**; back bearing = bearing ± 180°.
- Use the cosine rule (two sides + included angle) or sine rule (side + opposite angle) to find the missing side or angle.
- Convert the angle you found back into a three-figure bearing.

eg: GRY 104 (2016/17) Q1(vi)
q: A ship sails 4 km due north from a point O and then 3 km on a bearing of 040°. How far is the ship from O?
a: Let the ship go O → A (4 km north) → B (3 km on 040°). At A, the line back to O points south (180°) and the line to B is at 040°. The interior angle OAB = 180° − 40° = **140°**.

Cosine rule: $OB^2 = 4^2 + 3^2 - 2(4)(3)\cos 140° = 25 - 24(-0.7660) = 25 + 18.38 = 43.38$.

$OB = \sqrt{43.38} \approx$ **6.59 km**.
end

eg: GRY 104 (2016/17) Q2(a)
q: City A is 300 km due east of city B, and city C is 200 km on a bearing of 123° from city B. How far is it from C to A?
a: At B, the direction to A is 090° and to C is 123°, so the angle ABC = 123° − 90° = **33°**.

$CA^2 = 300^2 + 200^2 - 2(300)(200)\cos 33° = 90\,000 + 40\,000 - 120\,000(0.8387) = 130\,000 - 100\,641 = 29\,359$.

$CA = \sqrt{29\,359} \approx$ **171.3 km**.
end

eg: Two ships (drive exercise, Q6)
q: Two ships leave port Banco at the same time. The Argent sails on 045° for 20 km; the Gelt sails on 108° for 30 km. How far apart are they?
a: Angle between the courses at Banco = 108° − 45° = 63°.

$d^2 = 20^2 + 30^2 - 2(20)(30)\cos 63° = 1300 - 1200(0.4540) = 755.2$, so **d ≈ 27.5 km**.
end

eg: Mobile phone masts (drive exercise, Q1)
q: Mast Q is on a bearing of 100° from mast P and 40 km away. The bearing of mast R from Q is 150°. P and R are 66 km apart. (a) Find angle PQR. (b) Find the bearing of P from R.
a: (a) At Q, the back bearing to P is 100° + 180° = 280°, and the bearing to R is 150°. Angle PQR = 280° − 150° = **130°**.

(b) Sine rule for angle R: $\sin R = \frac{40\sin 130°}{66} = \frac{40(0.7660)}{66} = 0.4643$, so R ≈ 27.7°.

From R, the bearing back to Q is 150° + 180° = 330°. P lies 27.7° further anticlockwise (to the west), so the bearing of P from R = 330° − 27.7° ≈ **302°**.
end

eg: Corwood (drive exercise, Q4)
q: Brampton is 70 km due east of Abbott. The bearing of Corwood from Abbott is 015° and from Brampton is 290°. (a) Find the three angles of the triangle. (b) Find the distance from Corwood to Brampton.
a: (a) At Abbott: from due east (090°) to 015° is 90° − 15° = **75°**. At Brampton: from due west (270°) to 290° is **20°**. At Corwood: 180° − 75° − 20° = **85°**.

(b) Sine rule: $CB = \frac{70\sin 75°}{\sin 85°} = \frac{70(0.9659)}{0.9962} \approx$ **68 km**.
end

eg: Coastguards (drive exercise, Q9)
q: Coastguard stations P and Q are 25 km apart, Q due east of P. A ship S is 18 km from P and 20 km from Q. (a) Find angle SPQ. (b) Find the bearing of S from P.
a: (a) Cosine rule: $\cos P = \frac{18^2 + 25^2 - 20^2}{2(18)(25)} = \frac{324 + 625 - 400}{900} = \frac{549}{900} = 0.61$, so **angle SPQ ≈ 52°**.

(b) PQ points due east (090°) and S is north of the line, so the bearing of S from P = 90° − 52° = **038°**.
end

note: The drive's exercise sheet gives these answers: 1 (a) 130° (b) 302°; 2: 081°; 3 (a) 117° (b) 256°; 4 (a) 75°, 20°, 85° (b) 68 km; 5 (a) 83° (b) 089°; 6: 27.5 km; 7: 1,643 km; 8: 084°; 9 (a) 52° (b) 038°; 10: 101°.

## @exam
Bearing–trigonometry problems carry the big marks in Questions 1 and 2. Always draw the diagram with north lines, show how you found each interior angle, state which rule you are using, and give distances to a sensible accuracy with units.

- Using the bearing itself as the interior angle — you almost always need to subtract it from 180° or from another bearing.
- Forgetting that cos of an obtuse angle is **negative** (cos 140° = −0.766), which makes the distance *longer*.
- Using the sine rule when you do not know any side–opposite-angle pair.

## @formulas
Pythagoras :: c^2 = a^2 + b^2
Trig ratios :: \sin\theta = \frac{O}{H},\; \cos\theta = \frac{A}{H},\; \tan\theta = \frac{O}{A}
Sine rule :: \frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}
Cosine rule (side) :: a^2 = b^2 + c^2 - 2bc\cos A
Cosine rule (angle) :: \cos A = \frac{b^2 + c^2 - a^2}{2bc}
Area of a triangle :: \frac{1}{2}ab\sin C

## @quiz
Q: In right-angled triangle PQR (right angle at Q), PQ = 3a and QR = 4a. PR is
- 7a
+ 5a
- 12a
- 25a
why: PR is the hypotenuse: √(9a² + 16a²) = √(25a²) = 5a.

Q: tan θ equals
- opposite ÷ hypotenuse
- adjacent ÷ hypotenuse
+ opposite ÷ adjacent
- hypotenuse ÷ adjacent
why: SOH CAH TOA: Tan = Opposite / Adjacent.

Q: Which rule do you use to find a side when you know the other two sides and the angle between them?
- the sine rule
+ the cosine rule
- Pythagoras only
- the tangent rule
why: The cosine rule a² = b² + c² − 2bc cos A uses two sides and the included angle.

Q: A ship sails 4 km north, then 3 km on a bearing of 040°. The interior angle at the turning point is
- 40°
- 50°
+ 140°
- 220°
why: At the turning point the line back to the start points south (180°); the new course is 040°, so the angle between them is 180° − 40° = 140°.

Q: In the same problem, the ship's distance from its starting point is about
- 5.00 km
+ 6.59 km
- 7.00 km
- 2.65 km
why: d² = 16 + 9 − 24 cos 140° = 25 + 18.38 = 43.38, so d ≈ 6.59 km. (5 km would be the answer only if the angle were 90°.)
calc: d = \sqrt{25 - 24\cos 140°} \approx 6.59

Q: A is 300 km due east of B; C is 200 km from B on a bearing of 123°. The angle ABC is
- 123°
+ 33°
- 57°
- 213°
why: BA points along 090°, BC along 123°; the angle between them is 123° − 90° = 33°.

Q: In that problem, the distance CA is about
- 500 km
- 100 km
+ 171 km
- 361 km
why: CA² = 90,000 + 40,000 − 120,000 cos 33° ≈ 29,359, so CA ≈ 171.3 km.
calc: CA = \sqrt{130\,000 - 120\,000\cos 33°} \approx 171.3

Q: Two ships leave port on bearings 045° (20 km) and 108° (30 km). How far apart are they?
- 50 km
+ 27.5 km
- 36.1 km
- 10 km
why: The angle between the courses is 63°; d² = 400 + 900 − 1200 cos 63° ≈ 755.2, so d ≈ 27.5 km.

Q: cos 140° is
- positive
+ negative
- zero
- undefined
why: Cosine is negative for angles between 90° and 180°. cos 140° ≈ −0.766, which is why the distance in an obtuse triangle comes out longer.

Q: If the bearing of R from Q is 150°, the bearing of Q from R is
- 030°
+ 330°
- 210°
- 150°
why: Back bearing = 150° + 180° = 330°.

T: A ship sails 4 km due north from a point and then 3 km on a bearing of 040°. How far is the ship from the point?
marks: 5
src: Past exam · GRY 104, 2016/17, Q1(vi)
A: Let the start be O, the turning point A and the final position B. OA = 4 km (due north); AB = 3 km on 040°.

At A, the direction back to O is due south (180°) and the direction to B is 040°, so the interior angle OAB = 180° − 40° = 140°.

By the cosine rule:

$OB^2 = OA^2 + AB^2 - 2(OA)(AB)\cos 140°$

$= 16 + 9 - 24(-0.7660) = 25 + 18.38 = 43.38$

$OB \approx 6.59$ km.

T: City A is 300 km due east of city B, and city C is 200 km on a bearing of 123° from city B. How far is it from C to A?
marks: 10
src: Past exam · GRY 104, 2016/17, Q2(a)
A: At B, A lies on bearing 090° and C on 123°, so angle ABC = 123° − 90° = 33°.

By the cosine rule:

$CA^2 = BA^2 + BC^2 - 2(BA)(BC)\cos 33°$

$= 300^2 + 200^2 - 2(300)(200)(0.8387)$

$= 90\,000 + 40\,000 - 100\,641 = 29\,359$

$CA \approx 171.3$ km.

T: Triangle PQR is right-angled at Q; |PQ| = 3a cm and |QR| = 4a cm. Determine |PR| in terms of a.
marks: 3
src: Past exam · GRY 104, 2016/17, Q1(vii)
A: PR is the hypotenuse. By Pythagoras: $PR^2 = (3a)^2 + (4a)^2 = 9a^2 + 16a^2 = 25a^2$, so $PR = 5a$ cm.
