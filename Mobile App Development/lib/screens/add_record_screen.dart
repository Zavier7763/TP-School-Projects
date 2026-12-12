import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/statistics_screen.dart';
import 'package:part_2/screens/setting_screen.dart';

class AddRecordScreen extends StatefulWidget {
  const AddRecordScreen({super.key});

  static const routeName = '/add_record';

  @override
  State<AddRecordScreen> createState() => AddRecordScreenState();
}

class AddRecordScreenState extends State<AddRecordScreen> {
  //default selected tab index for BottomNavigationBar
  int selectedIndex = 0;

  //called when user taps BottomNavigationBar
  void onItemTapped(int index) {
    if (index == 0) {
      Navigator.of(context).pushNamed(HomeScreen.routeName);
    } else if (index == 1) {
      Navigator.of(context).pushNamed(StatisticsScreen.routeName);
    } else if (index == 2) {
      Navigator.of(context).pushNamed(SettingScreen.routeName);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF7F8FA),
      resizeToAvoidBottomInset: true,
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(18.0),
          children: [
            //"Add Record" text
            Container(
              alignment: Alignment.topLeft,
              padding: const EdgeInsets.only(top: 10.0, bottom: 12.0),
              width: double.infinity,
              child: Text(
                "Add Record",
                style: TextStyle(
                  fontSize: 40.0,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF06AFBE),
                ),
              ),
            ),
            SizedBox(height: 16),
            //container for date and edit icon
            Container(
              padding: EdgeInsets.symmetric(horizontal: 24, vertical: 15),
              width: 362,
              decoration: BoxDecoration(
                color: Color(0xFFFFFFFF),
                borderRadius: BorderRadius.circular(30.0),
                border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
              ),
              child: Row(
                children: [
                  //date text
                  Text(
                    "4 May 2025",
                    style: TextStyle(
                      fontSize: 28.0,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF606060),
                    ),
                  ),
                  Spacer(),
                  //edit icon
                  Icon(
                    Icons.calendar_today,
                    size: 48.0,
                    color: Color(0xFF36DAD9),
                  ),
                ],
              ),
            ),
            SizedBox(height: 24),
            //container for litres input
            Container(
              padding: EdgeInsets.symmetric(horizontal: 24, vertical: 15),
              width: 362,
              decoration: BoxDecoration(
                color: Color(0xFFFFFFFF),
                borderRadius: BorderRadius.circular(30.0),
                border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
              ),
              child: Row(
                children: [
                  //"litres" text
                  Text(
                    "Litres",
                    style: TextStyle(
                      fontSize: 28.0,
                      fontWeight: FontWeight.w400,
                      color: Color(0xFF949494),
                    ),
                  ),
                  Spacer(),
                  Expanded(
                    //input field for litres
                    child: TextField(
                      keyboardType: TextInputType.number,
                      textAlign: TextAlign.right,
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w500,
                        color: Color(0xFF606060),
                      ),
                      cursorColor: Color(0xFF36DAD9),
                      decoration: InputDecoration(
                        border: InputBorder.none,
                        hintText: "0",
                        hintStyle: TextStyle(color: Color(0xFF606060)),
                        contentPadding: EdgeInsets.zero,
                      ),
                      //limit input to 3 digits and only allow numbers
                      inputFormatters: [
                        LengthLimitingTextInputFormatter(3),
                        FilteringTextInputFormatter.digitsOnly,
                      ],
                    ),
                  ),
                  SizedBox(width: 8),
                  //"L" text
                  Text(
                    "L",
                    style: TextStyle(
                      fontSize: 28.0,
                      fontWeight: FontWeight.w400,
                      color: Color(0xFF949494),
                    ),
                  ),
                ],
              ),
            ),
            SizedBox(height: 24),
            //container for description input
            Container(
              padding: EdgeInsets.only(left: 24, top: 16),
              width: 362,
              decoration: BoxDecoration(
                color: Color(0xFFFFFFFF),
                borderRadius: BorderRadius.circular(30.0),
                border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
              ),
              //input field for description
              child: TextField(
                maxLines: null,
                minLines: 4,
                keyboardType: TextInputType.multiline,
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w400,
                  color: Color(0xFF606060),
                ),
                cursorColor: Color(0xFF36DAD9),
                decoration: InputDecoration(
                  border: InputBorder.none,
                  hintText: "Enter a description",
                  hintStyle: TextStyle(
                    fontSize: 24.0,
                    fontWeight: FontWeight.w400,
                    color: Color(0xFF949494),
                  ),
                  contentPadding: EdgeInsets.zero,
                ),
              ),
            ),

            SizedBox(height: 24),
            //container for save text
            Container(
              padding: EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              width: 362,
              decoration: BoxDecoration(
                color: Color(0xFF28A745),
                borderRadius: BorderRadius.circular(20.0),
              ),
              child: Center(
                //"save" text
                child: Text(
                  "Save",
                  style: TextStyle(
                    fontSize: 32.0,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFFFFFFFF),
                  ),
                ),
              ),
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
