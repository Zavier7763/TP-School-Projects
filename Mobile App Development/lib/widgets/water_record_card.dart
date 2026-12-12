import 'package:flutter/material.dart';

class WaterRecordCard extends StatelessWidget {
  final String date;
  final String litres;
  final String description;

  const WaterRecordCard({
    super.key,
    required this.date,
    required this.litres,
    required this.description,
  });

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.center,
      //container for water record card
      child: Container(
        width: 360,
        decoration: BoxDecoration(
          color: Color(0xFFFFFFFF),
          borderRadius: BorderRadius.circular(30.0),
          border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
        ),
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  //close icon
                  Icon(Icons.close, size: 32.0, color: Color(0xFFDC3545)),
                  Spacer(),
                  //edit icon
                  Icon(Icons.edit, size: 32.0, color: Color(0xFF36DAD9)),
                ],
              ),
              SizedBox(height: 8),
              Row(
                children: [
                  //date text
                  Text(
                    date,
                    style: TextStyle(
                      fontSize: 24.0,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF606060),
                    ),
                  ),
                  Spacer(),
                  //litres text
                  Text(
                    litres,
                    style: TextStyle(
                      fontSize: 24.0,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF606060),
                    ),
                  ),
                ],
              ),
              SizedBox(height: 8),
              //description text
              Text(
                description,
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.normal,
                  color: Color(0xFF949494),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
