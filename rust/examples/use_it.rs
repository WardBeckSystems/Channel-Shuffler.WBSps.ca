// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! Swaps left and right of a stereo block with the M468S Channel Shuffler.

use wbs_m468s::Shuffler;

fn main() {
    let mut shuffler = Shuffler::new();
    shuffler.set(serde_json::json!({"preset": 1}).as_object().unwrap()).unwrap(); // 1 = SWAP L/R
    let (mut left, mut right) = ([0.25_f32; 480], [0.5_f32; 480]);
    shuffler.process(48_000, &mut [&mut left, &mut right]);
    println!("left {}, right {}", left[0], right[0]);
    assert_eq!((left[0], right[0]), (0.5, 0.25));
}
