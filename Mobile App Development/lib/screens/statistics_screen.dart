import 'package:flutter/material.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/setting_screen.dart';

class StatisticsScreen extends StatefulWidget {
  const StatisticsScreen({super.key});

  static const routeName = '/statistics';

  @override
  State<StatisticsScreen> createState() => StatisticsScreenState();
}

class StatisticsScreenState extends State<StatisticsScreen> {
  //current selected tab index for BottomNavigationBar
  int selectedIndex = 0;

  //preset dates for the date range
  DateTime startDate = DateTime(2025, 5, 1);
  DateTime endDate = DateTime(2025, 5, 7);

  //function to convert month number to name
  String _monthName(int month) {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return months[month - 1];
  }

  //called when user taps BottomNavigationBar
  void onItemTapped(int index) {
    if (index == 0) {
      Navigator.of(context).pushNamed(HomeScreen.routeName);
    } else if (index == 1) {
      Navigator.of(context).pushNamed(StatisticsScreen.routeName);
    } else if (index == 2) {
      Navigator.of(context).pushNamed(SettingScreen.routeName);
    }

    //update the selected index
    setState(() {
      selectedIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF7F8FA),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(18.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            //"Statistics" text
            Container(
              alignment: Alignment.topLeft,
              padding: const EdgeInsets.only(top: 60.0, bottom: 12.0),
              width: double.infinity,
              child: Text(
                "Statistics",
                style: TextStyle(
                  fontSize: 40.0,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF06AFBE),
                ),
              ),
            ),

            SizedBox(height: 16),

            //for date range row
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                //start date picker
                GestureDetector(
                  onTap: () async {
                    DateTime? picked = await showDatePicker(
                      context: context,
                      initialDate: startDate,
                      firstDate: DateTime(2020),
                      lastDate: DateTime(2030),
                    );

                    if (picked != null) {
                      setState(() {
                        startDate = picked;

                        //ensure endDate is within 7 days of startDate
                        if (endDate.isBefore(startDate) ||
                            endDate.isAfter(startDate.add(Duration(days: 7)))) {
                          endDate = startDate.add(Duration(days: 7));
                        }
                      });
                    }
                  },
                  //start date container
                  child: Container(
                    alignment: Alignment.center,
                    padding: EdgeInsets.symmetric(horizontal: 4, vertical: 6),
                    width: 160,
                    decoration: BoxDecoration(
                      color: Color(0xFFFFFFFF),
                      borderRadius: BorderRadius.circular(20.0),
                      border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                    ),
                    child: Text(
                      "${startDate.day} ${_monthName(startDate.month)} ${startDate.year}",
                      style: TextStyle(
                        fontSize: 24.0,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF949494),
                      ),
                    ),
                  ),
                ),

                SizedBox(width: 12),

                //"to" text
                Text(
                  "to",
                  style: TextStyle(
                    fontSize: 32.0,
                    fontWeight: FontWeight.w400,
                    color: Color(0xFF949494),
                  ),
                ),

                SizedBox(width: 12),

                //end date picker
                GestureDetector(
                  onTap: () async {
                    DateTime? picked = await showDatePicker(
                      context: context,
                      initialDate: endDate,
                      firstDate: startDate,
                      lastDate: startDate.add(Duration(days: 7)),
                    );

                    if (picked != null) {
                      setState(() {
                        endDate = picked;
                      });
                    }
                  },
                  //end date container
                  child: Container(
                    alignment: Alignment.center,
                    padding: EdgeInsets.symmetric(horizontal: 4, vertical: 6),
                    width: 160,
                    decoration: BoxDecoration(
                      color: Color(0xFFFFFFFF),
                      borderRadius: BorderRadius.circular(20.0),
                      border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                    ),
                    child: Text(
                      "${endDate.day} ${_monthName(endDate.month)} ${endDate.year}",
                      style: TextStyle(
                        fontSize: 24.0,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF949494),
                      ),
                    ),
                  ),
                ),
              ],
            ),

            SizedBox(height: 20),

            //placeholder chart image
            Image.asset(
              "images/Screenshot 2025-06-01 090334.png",
              width: double.infinity,
              height: 270,
              fit: BoxFit.cover,
            ),

            SizedBox(height: 16),

            //total and average section
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                //"Total" text
                Column(
                  children: [
                    Text(
                      "Total",
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF606060),
                      ),
                    ),
                    //number of total litres
                    Text(
                      "410",
                      style: TextStyle(
                        fontSize: 48.0,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF06AFBE),
                        height: 1,
                      ),
                    ),
                    //"Litres" text
                    Text(
                      "Litres",
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF606060),
                      ),
                    ),
                  ],
                ),

                //"Average" text
                Column(
                  children: [
                    Text(
                      "Average",
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF606060),
                      ),
                    ),
                    //number of average litres
                    Text(
                      "58",
                      style: TextStyle(
                        fontSize: 48.0,
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF06AFBE),
                        height: 1,
                      ),
                    ),
                    //"Litres" text
                    Text(
                      "Litres",
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w400,
                        color: Color(0xFF606060),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),

      //BottomNavigationBar
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: selectedIndex,
        onTap: onItemTapped,
        backgroundColor: Color(0xFFF7F8FA),
        selectedItemColor: Color(0xFF36DAD9),
        unselectedItemColor: Color(0xFF36DAD9),
        iconSize: 50,
        selectedLabelStyle: TextStyle(fontSize: 20.0),
        unselectedLabelStyle: TextStyle(fontSize: 20.0),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
          BottomNavigationBarItem(
            icon: Icon(Icons.bar_chart),
            label: 'Statistics',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.settings),
            label: 'Settings',
          ),
        ],
      ),
    );
  }
}
